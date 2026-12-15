# Docket

A task and project board styled as a rack of work-order tickets, in navy and gold.

- **Board:** tasks sit in group columns, sorted into Now, Ongoing, Next and Later, with a Parking lot and a Done fold. Drag cards to move them, or reorder a card within its section with Alt+Up and Alt+Down.
- **Workspaces:** separate boards for each project, each with its own groups, goals and automations (for example, "checklist complete → mark done").
- **Views:** Board, Timeline, Table, Calendar, due-date List, Workload and Completed, plus a Portfolio page across all workspaces.
- **Tasks:** owner, status, priority, start and due dates, cost, link, checklist, notes and "waits on" dependencies.
- **Notepads:** lined notepad workspaces for meeting notes, with tables, links to tasks and search.
- **Keyboard:** `N` for a new task, `/` to search, `Esc` to close.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: markup, styles and script in one file. |
| `local-runtime.js` | Lets the page run outside claude.ai (see below). On claude.ai it does nothing. |

There is no build step and nothing to install.

## Where it runs

Docket was built as a claude.ai artifact. On claude.ai it saves your board to your Claude account, so it follows you to any device where you're signed in.

Opened anywhere else (GitHub Pages, a local file or another web host), `local-runtime.js` saves the board in that browser's local storage instead. Every feature works, and open tabs stay in sync, but:

- The board lives only in that browser on that device. Clearing site data, using a private window or switching browsers starts an empty board.
- Each person who opens a GitHub Pages copy gets their own separate, empty board. Nothing is shared between people.

Your existing board on claude.ai is stored with your Claude account, not in these files, so a copy opened elsewhere starts empty.

## Run it on your computer

Download the folder and open `index.html` in Chrome, Edge, Firefox or Safari.

## Publish it with GitHub Pages

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and **/ (root)**, then **Save**.
3. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/docket/`.

## Licence

No licence has been chosen yet, so by default others may view the code but not reuse it. Add a `LICENSE` file if you want to allow reuse.
