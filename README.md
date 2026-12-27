# Markdown notes app: roadmap and starter guide

26 Dec 2026 · @Pedro

Build a local editor first, then add the server, login, sync and offline support one milestone at a time.

## Dependencies

The finished app needs six runtime packages. Install each one only when its milestone starts.

| Package | Milestone | Why not write it yourself |
| --- | --- | --- |
| `react`, `react-dom` | 1 | The UI layer you already work with |
| `marked` | 1 | Markdown has many edge cases, and this package has no dependencies of its own |
| `dompurify` | 1 | `marked` [does not sanitize its output](https://github.com/markedjs/marked#usage), and a homemade sanitizer is a security risk |
| `express` | 3 | Routing, body limits and error handling. It is the heaviest choice, with 28 direct dependencies |
| `mongodb` | 3 | The official driver. It is enough without Mongoose |

Vite and its React plugin are development tools and never reach the user. The Vite template also adds `oxlint` and React type packages, which are harmless to keep.

### What to use instead of the usual packages

| Usual package | Use instead |
| --- | --- |
| `axios` | `fetch` |
| `uuid` | `crypto.randomUUID()` |
| `idb`, Dexie | A small Promise wrapper you write around IndexedDB |
| Redux, React Query | `useReducer` and your own sync module |
| React Router | One piece of state: the selected note ID |
| Mongoose | The driver, a validation function and MongoDB indexes |
| `bcrypt` | Argon2id from [Node’s `crypto`](https://nodejs.org/api/crypto.html) |
| `jsonwebtoken`, Passport | A random session token in a cookie, stored hashed in MongoDB |
| `ws`, Socket.IO | Server-Sent Events (SSE): `EventSource` in the browser, a normal Express response on the server |
| `cors` | Vite’s proxy in development, one shared origin in production |
| `nodemon`, `dotenv` | `node --watch --env-file=.env` |
| Jest | `node:test` and `node:assert` |
| `vite-plugin-pwa` | A hand-written manifest and service worker |

SSE replaces WebSockets because only the server needs to push; saves already travel over HTTP. The browser also [reconnects by itself](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events). Choose `ws` only if practising WebSockets is a goal in itself.

**Before adding a package:** write it yourself if it is under about 100 lines and a bug would only be annoying. Install it if a bug could expose data or the format has a long specification.

## Roadmap

Each milestone leaves you with a working app. Move on only when its finish line is true.

| # | Milestone | What you build | Finish line | What it refreshes |
| --- | --- | --- | --- | --- |
| 1 | Local editor | One note, live preview, autosave to IndexedDB | Type, reload, and the note is still there | Effects, closures, Promises |
| 2 | Note list | Create, select, delete, search, Markdown export | You can use it daily on one computer | State design, derived data |
| 3 | API | Express routes, MongoDB, validation, error handling | Tests cover each route, including bad input | Middleware, REST, indexes |
| 4 | Login and hosting | Password hashing, sessions, HTTPS deployment | A second test user can’t read or change your notes | Auth, cookies, permissions |
| 5 | Sync | Push local edits, pull remote ones, keep both copies on conflict | Two browsers edit the same note offline and no text is lost | Race conditions, idempotency |
| 6 | Live updates | An SSE message that says “something changed”, followed by a pull | An edit on the laptop reaches the open phone without a refresh | Streams, connection cleanup |
| 7 | Install and offline | Manifest, service worker, cached app files | The installed app opens in airplane mode, and edits sync later | PWA lifecycle, caching |

Two choices keep this small:

- **Search stays on the device.** Every note is already in IndexedDB, so a text filter works offline and needs no search endpoint.
- **Hosting comes before phone testing.** Service workers and [`crypto.randomUUID()`](https://developer.mozilla.org/en-US/docs/Web/API/crypto/randomUUID) need HTTPS or `localhost`. Opening your laptop’s local IP address on the phone won’t work.

Leave out for now: real-time co-editing, images, shared notes, folders and end-to-end encryption.

## Decisions to settle now

The note’s shape is the one thing that is painful to change later, so use it from milestone 1.

| Field | Set by | Purpose |
| --- | --- | --- |
| `id` | Device | A UUID, so notes can be created offline |
| `body` | Device | The Markdown text; the title is its first line |
| `createdAt`, `updatedAt` | Device | Display and sorting only, because device clocks can be wrong |
| `deletedAt` | Device | Marks a deletion so that it can sync |
| `version` | Server | Taken from one counter per user that rises on every save; `0` means never synced |
| `dirty` | Device, never sent | This note has edits the server doesn’t have |
| `userId` | Server, never trusted from the client | Ownership, checked in every query |

### Sync rules for milestone 5

1. Every edit is saved to IndexedDB first and marked `dirty`.
2. The device sends the note with the last `version` it received. Only one save per note is in flight at a time.
3. If the versions match, the server saves the note with the next counter value. If they don’t, it answers `409` with its own copy.
4. If both texts are identical, treat a mismatch as success. This covers a save that worked but whose reply was lost.
5. On a real conflict, the server’s copy keeps the ID and the local text becomes a new note.
6. If you typed while a save was in flight, store the new `version` but keep the note `dirty`.
7. `GET /changes?since=<version>` returns newer notes in version order. The device stores them first, then moves its cursor forward.
8. A pull never overwrites a `dirty` note. Its next push will find the conflict.

⚠️ The server must process one save per user at a time. Otherwise version 6 can become visible before version 5, and a device that pulls in between never receives 5. A small Promise queue per user is enough while you run a single server process.

## Start here: milestone 1

Build one page with a text area, a preview and reliable autosave. There is no server, login or note list yet.

### Set up

Install [Node 26 LTS](https://nodejs.org/en/download), then run:

```bash
mkdir notes-app && cd notes-app
git init
npm create vite@latest client -- --template react --no-interactive
cd client
npm install
npm install marked dompurify
npm run dev
```

Add a root `.gitignore` with `node_modules`, `dist` and `.env`. Create `server/` beside `client/` when milestone 3 starts. Then add these files inside `client/src/`:

| File | One job |
| --- | --- |
| `App.jsx` | Holds the current note and lays out the page |
| `Editor.jsx` | The text area; reports changes upwards |
| `Preview.jsx` | Shows sanitized HTML |
| `markdown.js` | Text in, safe HTML out |
| `db.js` | Opens IndexedDB; `getNote` and `putNote` return Promises |
| `debounce.js` | Your debounce, with a way to flush it immediately |

### Build it in this order

- [ ] Clear the template and show a controlled text area
- [ ] Show its text through `marked`, then `DOMPurify`, in the preview
- [ ] Write `db.js` and try it from the browser console before connecting React
- [ ] Load the note on start, and show a loading state until it arrives
- [ ] Save on every change, without debounce
- [ ] Add the debounce, at about 300 ms
- [ ] Save immediately when the page becomes hidden (`visibilitychange`)
- [ ] Show “Saving”, “Saved” or “Couldn’t save”

### Check it by hand

- [ ] Type, wait for “Saved”, reload: the text is there
- [ ] Type and switch tabs at once, then reload: the last words are there
- [ ] Reload on a slow start: the empty initial state never overwrites the saved note
- [ ] Enter `<img src=x onerror=alert(1)>`: no alert appears
- [ ] Paste a very long note: typing still feels smooth

Write automatic tests for `debounce.js` with `node --test`. Its [mock timers](https://nodejs.org/api/test.html) avoid real waiting.

### Hints for where you may get stuck

- IndexedDB creates stores only inside `onupgradeneeded`, which runs when the database is new or its version number rises.
- A write is finished when its transaction completes, not when the request succeeds.
- If the debounce never fires properly, check whether React creates a new debounced function on each render.
- Strict Mode runs effects twice in development. If that breaks something, the effect is missing cleanup.

### Keep it as practice

Write `db.js`, `debounce.js` and the load/save effect without AI. After 20–30 minutes stuck, ask for a hint, not code. Commit after each ticked step, and ask for a review at the end.

## Notes for later milestones

- **Local data can disappear.** Safari can delete script-created data after [seven days of browser use without interaction](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Call `navigator.storage.persist()`, and keep the Markdown export from milestone 2.
- **Passwords:** OWASP’s Argon2id minimum is [19 MiB of memory, 2 iterations and 1 degree of parallelism](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Use a new random salt for each password.
- **Sessions:** set the cookie to `HttpOnly`, `Secure` and `SameSite=Lax`. Limit login attempts, and create your own user with a script so there is no public sign-up.
- **Live updates:** without HTTP/2, a browser allows only [six SSE connections per domain](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) across all tabs. Pull after every reconnect, since messages sent meanwhile are lost.
- **Logging out:** clear IndexedDB, but warn first if any note is still `dirty`.

## Commit conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): short description
```

| Type | When |
| --- | --- |
| `feat` | new functionality |
| `fix` | bug fix |
| `chore` | setup, config, dependencies |
| `refactor` | restructuring without behavior change |
| `test` | adding or fixing tests |
| `docs` | README, AGENTS.md, comments |

Examples:

```
chore(client): scaffold vite react-ts project
feat(editor): add controlled textarea
feat(db): implement getNote and putNote with IndexedDB
fix(debounce): prevent new function on every render
test(debounce): add mock timer tests
```

Rules: lowercase, no period at the end, one logical change per commit, description under 72 characters. Commit after each ticked step in the milestone checklist.

## Sources

Package details come from the npm registry on 26 December 2026: React 19.3.1, Vite 8.4.6, marked 18.4.4, DOMPurify 3.5.2, Express 5.3.0 and the MongoDB driver 8.0.0, which needs Node 22.24 or newer. Other facts are linked where they appear.


## Ideas
- [_] the app should open the last edited note/page
