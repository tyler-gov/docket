/*
 * local-runtime.js
 *
 * This app was built as a claude.ai artifact. On claude.ai, the page gets its
 * storage (and, for Brief Stack, Claude itself) from the artifact runtime,
 * exposed as window.claude.use(...).
 *
 * When the page is opened anywhere else (GitHub Pages, a local file, any web
 * host), that runtime is missing. This file fills the gap with a small
 * stand-in that saves everything in this browser's localStorage:
 *
 *   claude.use("db")     -> collections and documents with live updates,
 *                           kept in localStorage and synced across open tabs
 *   claude.use("user")   -> the person using this browser owns the data
 *   claude.use(other)    -> null, so features that need Claude (Brief Stack's
 *                           summaries) show their "not available" message
 *
 * On claude.ai the real runtime is present and this file does nothing.
 *
 * Data saved this way stays on this device and in this browser only. Clearing
 * site data, using a private window or switching browsers starts empty.
 */
(function () {
  "use strict";
  if (window.claude && typeof window.claude.use === "function") return;

  var script = document.currentScript;
  var app = (script && script.getAttribute("data-app")) || "app";
  var PREFIX = "local-runtime:" + app + ":";
  var listeners = {}; // collection name -> array of {next, error}

  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }

  function readCollection(name) {
    try { return JSON.parse(localStorage.getItem(PREFIX + name) || "{}") || {}; }
    catch (e) { return {}; }
  }

  function writeCollection(name, docs) {
    localStorage.setItem(PREFIX + name, JSON.stringify(docs)); // throws if storage is full
  }

  function snapshot(name) {
    var docs = readCollection(name);
    var list = Object.keys(docs).map(function (id) {
      var data = docs[id];
      return { id: id, exists: true, data: function () { return clone(data); } };
    });
    return { docs: list, size: list.length, empty: list.length === 0, metadata: { fromCache: false, hasPendingWrites: false } };
  }

  function emit(name) {
    (listeners[name] || []).slice().forEach(function (l) {
      try { l.next(snapshot(name)); } catch (e) { setTimeout(function () { throw e; }); }
    });
  }

  function setPath(obj, path, value) {
    var keys = path.split(".");
    var o = obj;
    for (var i = 0; i < keys.length - 1; i++) {
      if (typeof o[keys[i]] !== "object" || o[keys[i]] === null) o[keys[i]] = {};
      o = o[keys[i]];
    }
    o[keys[keys.length - 1]] = value;
  }

  function change(name, fn) {
    return new Promise(function (resolve, reject) {
      try {
        var docs = readCollection(name);
        fn(docs);
        writeCollection(name, docs);
      } catch (e) {
        reject(e);
        return;
      }
      resolve();
      setTimeout(function () { emit(name); }, 0);
    });
  }

  function docRef(name, id) {
    return {
      id: id,
      path: name + "/" + id,
      set: function (data, options) {
        return change(name, function (docs) {
          var value = clone(data) || {};
          docs[id] = options && options.merge ? Object.assign({}, docs[id] || {}, value) : value;
        });
      },
      update: function (partial) {
        return change(name, function (docs) {
          if (!docs[id]) throw new Error("No document to update: " + name + "/" + id);
          var value = clone(partial) || {};
          Object.keys(value).forEach(function (k) { setPath(docs[id], k, value[k]); });
        });
      },
      delete: function () {
        return change(name, function (docs) { delete docs[id]; });
      },
      get: function () {
        var data = readCollection(name)[id];
        return Promise.resolve({ id: id, exists: data !== undefined, data: function () { return clone(data); } });
      }
    };
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function collectionRef(name) {
    return {
      id: name,
      doc: function (id) { return docRef(name, id || newId()); },
      add: function (data) {
        var ref = docRef(name, newId());
        return ref.set(data).then(function () { return ref; });
      },
      get: function () { return Promise.resolve(snapshot(name)); },
      onSnapshot: function (next, error) {
        var entry = { next: next, error: error };
        (listeners[name] = listeners[name] || []).push(entry);
        setTimeout(function () { if ((listeners[name] || []).indexOf(entry) !== -1) next(snapshot(name)); }, 0);
        return function unsubscribe() {
          listeners[name] = (listeners[name] || []).filter(function (l) { return l !== entry; });
        };
      }
    };
  }

  var db = {
    collection: collectionRef,
    doc: function (path) {
      var parts = String(path).split("/");
      return docRef(parts[0], parts.slice(1).join("/"));
    }
  };

  // Another tab of the same app changed something: refresh this tab too.
  window.addEventListener("storage", function (e) {
    if (e.key && e.key.indexOf(PREFIX) === 0) emit(e.key.slice(PREFIX.length));
  });

  var user = { isOwner: function () { return Promise.resolve(true); } };

  window.claude = {
    local: true,
    use: function (capability) {
      if (capability === "db") return Promise.resolve(db);
      if (capability === "user") return Promise.resolve(user);
      return Promise.resolve(null);
    }
  };
})();
