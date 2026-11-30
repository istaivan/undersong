# GITREPADD PLAYBOOK

The command is `gitrepadd`. The tool is `D:\DPS GitRepADD` (`gitrepadd.cmd`, `gitrepadd.ps1`, `config.json`). Run it from a game directory, the folder that has `package.json` or a `VERSION` file. `gitrepadd login` once, then `gitrepadd`. `gitrepadd` returns at once. The checklist is `_out\gitrepadd\STATUS.txt`. `gitrepadd status` prints the account and that file. It does not print a token. `gitrepadd foreground` runs the same checklist in the calling session.

This file is the doctrine. `LEARNINGS.md` beside the tool only points here. Edit this file, then copy it onto the game's `_playbooks\GITREPADD_PLAYBOOK.md`. Do not edit the landing pad first. The harvest keeps the newest copy it can see, and it does not look inside `D:\DPS GitRepADD`.

## The playbook and the tool grow together

**This is the point of the tool, not a footnote to it.**

This playbook is not finished. Neither is `D:\DPS GitRepADD`. The standing order is the same one polyitch and polyasset run under: **gitrepadd and this playbook are improved recursively, together, every time a CLI uses the tool on an actual game — the first time and every subsequent time — not only when something breaks.**

A game is not merely a consumer of gitrepadd. Each game it is pointed at is the occasion on which gitrepadd gets better, because a real tree is the only thing that finds the gaps a fixture never will: the drive that does not record ownership, the credential that is for Copilot and not for git, the file that is over GitHub's limit, the `package.json` flag that is about npm and not about the jam. **Expect a tool change per `gitrepadd`.** A sitting that published a game and changed nothing in `D:\DPS GitRepADD` is the suspicious one. The command prints that sentence when it finishes, so the next CLI sees it in the output and does not have to remember to open this file.

| We hit… | Also do… |
|---|---|
| A push, a create, or a login that fails | Fix `gitrepadd.ps1`. Append a dated field note **here**. Say what was wrong before the fix. |
| A file GitHub will reject, or a class of file this game must not publish | Add the ignore, keep the 95 MB abort, and name the measured size in the field note. Do not delete the file from disk. |
| A credential, host, or account shape the cache does not already know | Teach the login path. Do not write a token into this folder. Do not reuse a Copilot CLI credential as a git credential. |
| `safe.directory`, a hook, or a git that lies about "not a repository" | Fix the command the tool runs. Record `safe.directory` for that one folder, not for every directory on the machine. |
| A rule that would force-push, delete a zip, or change the global git name | Do not ship it. Those are NEVER, below. |
| A sister playbook that says the opposite about publishing | One pointer there. Do not fork a second gitrepadd doctrine. |

**How (so any LLM does it the same way):**

1. Fix the tool until this game's publish works (login, ignore, commit, create or push).
2. Do not weaken NEVER. A new game may add an ignore. It may not turn a public jam repo private, and it may not force-push.
3. Append a dated field note to **this** playbook. The note says what changed **and what was wrong before it**. A note that only says "added X" has no fossil in it. Newest note on top.
4. Copy this file onto the game's `_playbooks\GITREPADD_PLAYBOOK.md` so the next harvest can see it.
5. One pointer on a sister playbook only when that playbook currently says the opposite. Do not rewrite its job.
6. Snapshot `prior versions\` **after** the publish succeeds. Never before. Never overwrite. Never delete one to tidy up.

A game-only workaround that leaves gitrepadd and this file stale is a missed step, not a ship.

## Prior versions (and how to date a tool you find)

**The counterweight to recursive improvement.** The section above says gitrepadd changes on every game it touches. That is the point, and it is exactly how you get "these tools used to work great, now there's a runaway worsening."

The shelf is `D:\DPS GitRepADD\prior versions\<date>-<why>\`. Copy `gitrepadd.ps1`, `gitrepadd.cmd`, and `config.json` into a new folder. The shelf holds verified-good states: snapshot after a push has succeeded, not before the edit.

- Never overwrite a snapshot.
- Never delete one to tidy up.
- To date a copy you find, read the field notes below. Each note says what was wrong before the change. Match the behaviour you see to that fossil, then diff against the snapshot from before that note.

The first snapshot is `prior versions\2026-11-29-first-publish\`. It is the tool that created the public repository, before this playbook existed and before the command printed the recursion line.

## What the command does

`config.json` holds the account and nothing secret: GitHub user `istaivan`, commit name `istaivan`, commit email `exedexes1@gmail.com`, visibility `public`, branch `main`, max file 95 MB.

- The global git name stays `Doug Stoothoff`. The email was already `exedexes1@gmail.com`. gitrepadd sets the name and email on the game repository only.
- The first `gitrepadd login` opens GitHub in the browser. Continue with the Google account linked to `istaivan`. Git Credential Manager then keeps the session in Windows Credential Manager. Later runs do not ask. This is the same shape as `steamcmd`: one login, then a cached session.
- A Windows target named `https://github.com:istaivan.copilot-cli` is the Copilot CLI login. It is not a git push credential. The repository pins `credential.https://github.com.username=istaivan`.
- `gh` was not installed on the first use. The tool creates the GitHub repository through the API with the cached credential. No token is written under `D:\DPS GitRepADD`.
- The repository name comes from `package.json` `"name"`. A game with `VERSION` and no `package.json` uses the folder name.
- `gitrepadd` does not stay in the calling session. It writes the checklist to `_out\gitrepadd\STATUS.txt` and starts the worker with `Win32_Process.Create`, so the worker is not a child of the caller. A caller that lives in a kill-on-close job would otherwise reap that child on the way out. `cmd.exe` owns `worker.log`, `worker.err`, and `worker.exit`, and its pid is `worker.pid`. `gitrepadd status` reads the file. It does not call GitHub.
- The checklist is eight steps: account, safe, preflight, ignore, stage, commit, remote, push. A slow step (preflight, stage, push) prints a red `[PRE-NOTE: TIME-INTENSIVE]` line before it starts, then a blue `[HH:MM:SS] name exit=<rc> :: summary (X/8)` line. The status file gets the plain line. The last line is `GITREPADD DONE ... (8/8)`. A failure is `GITREPADD STOP`. A heartbeat line is written every 15 seconds during a slow step.
- `"private": true` in `package.json` is an npm flag. A jam repository is public. gitrepadd does not treat that flag as a private GitHub repo.
- No repository yet: create an empty public repo (no generated README) and `git push -u origin HEAD:main`.
- Repository already there: fetch, fast-forward if we are strictly behind, then push. If the histories have diverged, stop. There is no force push.
- A file that the ignore rules do not cover and that is over 95 MB aborts the run and names the file. GitHub's hard limit is 100 MB. The margin is so the upload does not fail at the end.

## What must not enter the repository

GitHub rejects one file over 100 MB. The packaged tree of a DPS game does not fit. The files stay on disk. Keep-forever still applies. They are ignored, not deleted.

Measured on Someone Has Inevitably Forgotten Tuesday, 2026-11-29, before any commit existed:

| Path | Size | Why it stays out |
|---|---|---|
| `ue5/Intermediate` | 2,486 MB | Unreal build debris |
| `dist-desktop` | 2,102 MB | Electron output |
| `_out` | 1,487 MB | battery, ship, and smoke logs |
| `live/assets/music/*.mp3` | 501 MB, 80 files | unshipped master. Largest file 17.7 MB |
| `promo/*.mp4` | 453 MB, 14 files | capture video |
| root `*-win-unpacked.zip` | 312 MB each | over the 100 MB limit |
| root `*-win64.exe` | 262 MB each | over the 100 MB limit |
| `live/assets/music/*.ogg` | 242 MB, 80 files | unshipped twin. The page plays Opus |
| `node_modules` | 203 MB | restored from the lockfile |
| `ue5/Binaries` | 60 MB | Unreal build output |

The desktop pack already omits the mp3 and ogg twins (`!live/assets/music/*.mp3`, `!live/assets/music/*.ogg`). The git rule matches that pack. The 80 Opus tracks are 167 MB and each file is under the limit, so they are in the repository: they are the audio the page plays. Current promo stills stay. The premise file stays. A root `*.exe` that the ignore fails to catch aborts the run.

gitrepadd publishes the latest version only. Obsolete versions stay on disk. The user uploads those by hand. The ignore rules, which do not delete anything, are:

- `prior versions/`, `back issues/`, and `back-issues/`
- a directory whose name contains the word `versions`
- a top-level directory, or a directory directly under `promo/`, whose name contains a version number older than the `VERSION` file
- `*.zip` and `*.7z`, which covers back-issue zips

A directory whose only entry is one `.zip` is a game brought back as that zip. gitrepadd unpacks it in place before the marker check, so GitHub gets the files. The zip stays on disk and stays ignored. One wrapper folder inside the zip is lifted, so `package.json` or `VERSION` can land at the game root. An entry that would leave the directory, or that would overwrite a path already there, stops the run. A directory with any other file, or more than one zip, is left packed. Six asset zips and a subfolder, which is what Imaginary Game Jam 04-2026 is, stay packed.

A file over 100 MB that the other ignore rules do not already cover stays on disk. gitrepadd adds that exact path to its gitignore block and writes `GITREPADD_MISSING.md` at the game root, with the size and the path. A file between 95 MB and 100 MB still stops the run. That band is real content GitHub might warn on and that this tool still refuses. Nothing in either band is deleted.

Incomplete downloads stay on disk and out of the repository. The names end in `.partial` or `.partial-FAILED`. They are not the game. `dist-v*` desktop packs stay out, the same way `dist-desktop` does, because those packs hold a file over 100 MB. A directory named `DerivedData` stays out, the same way `DerivedDataCache` does. `PLAY_v0_65` is an old version folder: the underscores stand in for dots. A directory directly under `Packaged/` is judged the same way as one under `promo/`.

Local capture and packaged-run folders stay out wherever they sit. The names are `_capture*`, `_release*`, `_runtime*`, `_smoke*`, and `_perf`. Rosebud Cat Blaster I holds about 59 GB of `_capture*` under `tools/`, and the playable page is the 148 MB `live/` tree. Those captures are not uploaded. `_perf` is the same kind of output as the heartbeat files under `tools\_perf`.

The last resort is one default itch zip. It applies only when the tree has no playable page (`live/index.html`, `index.html`, or a `package.json` `main` that points at an html file that exists) and a visitor would otherwise get no working game. The zip's name ends in `-itch.zip`, it is not a `.partial` or `.partial-FAILED`, and it is 100 MB or smaller. `*_FULL.zip` and `*ARCHIVE_FULL.zip` stay on disk. They are not that fallback. A name ending in `-NP-itch.zip` is used only when no plain `-itch.zip` under the limit is present. When a playable page is present, every zip stays ignored and the page is the game. The missing-note file says which of these happened.

A folder at the current version stays. `live/` stays. Each detected archive directory is its own gitignore line. A PowerShell here-string does not keep a newline before the closing `"@`, so appending the first archive path onto `back-issues/` glues the two together and that old tree is committed. The writer puts a newline back before it appends. If a path was already committed, the next run takes it out of the index with `git rm --cached` and pushes that removal. The files remain on disk. That push does not rewrite history, so a commit that already uploaded the old tree still holds those blobs. There is no force push.

Drive D: does not record file ownership. Git 2.55 then says "dubious ownership", and `git config --local` hides that behind "can only be used inside a git repository" even after `git init` has succeeded. gitrepadd records `safe.directory` for the one game folder in the global git config, which is the exception Git prints, and passes the same path on each command. It does not mark every directory safe.

## Additive only

Preservation covers the game as it sits on the drive. Source, art, zips, EXEs, and old version folders stay untouched. That rule does not freeze the utility. gitrepadd still updates itself, rewrites the gitignore block it owns, cleans the process files it created, changes the Git index, commits, and pushes.

The job is to put the latest tree onto GitHub. It is not to clean the game off the drive. A run may ignore an old tree so the next commit does not upload it. A run may take an already-tracked obsolete path out of the index with `git rm --cached`. Both leave the file on disk. After that index edit the tool checks that every one of those paths is still on disk, and it stops if any path is missing.

`git clean` is refused. `git rm` without `--cached` is refused. A path outside the tool's own process files cannot be deleted.

Process files the tool created in order to run are cleaned up on purpose, so they do not balloon. That is `_out\gitrepadd\worker.log`, `worker.err`, and `gitrepadd-untrack-*.txt` under `%TEMP%` (including a list left behind by a run that stopped). `worker.pid`, `worker.exit`, `worker-launch.cmd`, and `STATUS.txt` are overwritten in place, one of each. Those are not source. Old versions, zips, EXEs, and the game tree are never deleted.

## NEVER

- Never delete, move, or overwrite the game's own files on the drive: source, art, zips, EXEs, prior versions. Skipping an upload is not permission to remove them. The utility's own files, the process files it created, and the gitignore block it owns are not the game.
- Never force-push.
- Never delete a shipped zip, EXE, or a `prior versions` snapshot.
- Never write a token, a password, or a `.env` into the tool folder or the game repository.
- Never change the global `user.name` or `user.email`.
- Never commit a file over 95 MB. A file over 100 MB is named in `GITREPADD_MISSING.md` and left on disk. It is not uploaded, and it is not deleted.
- Never upload a `.partial` or `.partial-FAILED` file. Never upload a `*_FULL.zip` or `*ARCHIVE_FULL.zip` as the stand-in for the game. The only zip that may enter the repository is one default `-itch.zip`, and only when the tree has no playable page and that zip is 100 MB or smaller.
- Never commit a prior-versions tree, a back-issue zip, or a folder whose version is older than `VERSION`. Leave those for a manual upload. Never delete them from disk to keep them out of the repository.
- Never treat `"private": true` in `package.json` as an instruction to make the GitHub repository private.
- Never publish a drive root.
- Never reuse the Copilot CLI credential as the git credential.

## Roadmap

This is the utility's roadmap. It is not a game `VERSION`, and a gitrepadd run does not bump one.

The order is gradual. Each line is one real tree, then a field note, then the next tree. A larger tree waits until the smaller ones have been through the detached command.

| Step | Tree | State |
|---|---|---|
| 1 | Someone Has Inevitably Forgotten Tuesday. Already public. Detached run, nothing new to commit, push already up to date. A second detached run committed the landing pad. | Done 2026-11-29. Both runs `GITREPADD DONE (8/8)`. Landing pad commit `dd13393`. |
| 2 | One small jam that has `package.json`. SlapJam 3 One Button. | Done 2026-11-29. New public repo https://github.com/istaivan/up-and-to-the-right. 441 files, commit `df78739`. |
| 3 | One game that has `VERSION` and no `package.json`. Cask of Amontillado. | Done 2026-11-29. Public https://github.com/istaivan/cask-of-amontillado. Create `95a30d1`. Tip update `1375167` stopped tracking 581 old paths. All 581 are still on D:\. |
| 4 | Super Free AI Game Jam #2. Smallest of the next ten by kept size, 6.7 MB. | Done 2026-11-29. https://github.com/istaivan/the-abacus-is-always-on-patrol. 117 files, `bb72410`. |
| 5 | Write This Down. 7.2 MB. No `productName`, no `VERSION` file. | Done 2026-11-29. https://github.com/istaivan/write-this-down. `f52ba4f` used the slug. Pad `3526d32` used the folder title. |
| 6 | Return To Castle Hu-Nam. 12.7 MB. No `VERSION` file. | Done 2026-11-29. https://github.com/istaivan/return-to-castle-hu-nam. `f98eccc`. Folder title, package version `5.50.0`. |
| 7 | Life Of Rixlor latest-ver-only. 17.2 MB. No `package.json`. | Done 2026-11-29. https://github.com/istaivan/life-of-rixlor-latest-ver-only. `6794462`. `VERSION` `1.34`. Slug is the whole folder name. |
| 8 | Meaty Tesseract Ham Jam. 22.1 MB. | Done 2026-11-29. https://github.com/istaivan/meaty-tesseract. `8f25865`. Folder title, package version `3.20.0`. |
| 9 | The Vibe Shift. 25.0 MB. | Done 2026-11-29. https://github.com/istaivan/the-vibe-shift. `c2f2aa0`. Folder title, package version `3.50.0`. |
| 10 | Wyrm Blaster November 2025. 28.9 MB. | Done 2026-11-29. https://github.com/istaivan/wyrm-blaster. `666324b`. Folder title, package version `4.50.0`. |
| 11 | Faithful or Fickle latest-ver-only. 31.4 MB. No `package.json`. | Done 2026-11-29. https://github.com/istaivan/faithful-or-fickle-latest-ver-only. `176091a`. `VERSION` `12.30`. |
| 12 | Clover Delve. 34.7 MB. `package.json` and a `VERSION` file. | Done 2026-11-29. https://github.com/istaivan/clover-delve. `49c2678`. Folder title. `VERSION` `4.25` wins over package `4.25.0`. |
| 13 | Chiral Mirror latest-ver-only. 180.9 MB. Largest file 54.9 MB, under the 95 MB stop. | Done 2026-11-29. https://github.com/istaivan/chiral-mirror. `f2ae770`. Folder title. `VERSION` `3.02` wins over package `3.2.0`. GitHub warned GH001 on a 54.93 MB wav and accepted the push. Follow-up `30df680` stopped tracking the v1.64 tree: 26 paths, 0 missing on disk. |
| 14 | First ten, through Chiral Mirror. | Done 2026-11-29. The next ten under the 95 MB stop are steps 15-24. |
| 15 | FluxWobble July 2025. 191.9 MB. No `package.json`. `VERSION` `4.00`. Max file 14.0 MB. | Done 2026-11-29. https://github.com/istaivan/fluxwobble-july-2025. `a44e882`. Folder title. 296 files. `old versions/` ignored. |
| 16 | SPEED Micro Jam 62. 203.5 MB. Slug `glacier-aid-call`. Max file 33.5 MB. | Done 2026-11-29. https://github.com/istaivan/glacier-aid-call. `2f676ab`. Folder title, package version `8.17.0`. 2018 files. |
| 17 | Supa Dupa AI Jam 2026-11-20. 215.4 MB. Slug `the-pointer-never-returns-until-it-does`. | Done 2026-11-29. https://github.com/istaivan/the-pointer-never-returns-until-it-does. `e10db2a`. Title is productName. `VERSION` `0.59` wins over package `0.59.0`. |
| 18 | Tidal Genesis. 324.7 MB. Slug `tidal-genesis`. | Done 2026-11-29. https://github.com/istaivan/tidal-genesis. `72d6b97`. Folder title. `VERSION` `4.50` wins over package `4.5.0`. 434 files. |
| 19 | Wording Well. 359.9 MB. 6913 kept files. Slug `wording-well`. | Done 2026-11-29. https://github.com/istaivan/wording-well. `3ea2c1d`. Folder title, package version `2.46.0`. Stage 6910 files. |
| 20 | Anjin Bay. 402.9 MB. 4646 kept files. Slug `anjin-bay`. | Done 2026-11-29. https://github.com/istaivan/anjin-bay. `28d1f11`. Folder title, package version `4.10.0`. Stage 4647 files. |
| 21 | The Machinist's Boots. 416.9 MB surveyed. Slug `the-machinists-boots`. | Done 2026-11-29. https://github.com/istaivan/the-machinists-boots. `3c91086`. Folder title. `VERSION` `5.55` wins over package `5.5.5`. First create was HTTP 400. Follow-up push exited 0. |
| 22 | Rosebud Cat Blaster II. 483.4 MB. Slug `getting-even-cattier`. | Done 2026-11-29. https://github.com/istaivan/getting-even-cattier. `23a53d4`. Folder title, package version `4.32.0`. Stage 1295 files. `source code versions/` ignored. |
| 23 | Damnatio Memoriae. 745.3 MB. Slug `damnatio-memoriae`. | Done 2026-11-29. https://github.com/istaivan/damnatio-memoriae. `23f772c`. Folder title, package version `3.00.0`. Stage 1737 files. |
| 24 | Penguin, flight-of-the-flightless. 845.2 MB. Largest file 70.4 MB, under the 95 MB stop. | Done 2026-11-29. https://github.com/istaivan/flight-of-the-flightless. `1f39a9b`. Folder title, package version `27.0.8`. Stage 2762 files. GitHub warned GH001 on `live/polyasset/bundle.pax` at 70.38 MB and accepted the push. |
| 25 | Rosebud Cat Blaster I. 229.5 MB kept after captures stay on disk. Slug `its-time-to-get-catty`. | Done 2026-11-29. https://github.com/istaivan/its-time-to-get-catty. `bdb0a429`. 888 files. Package version `5.55.0`. |
| 26 | undersong. 336.3 MB kept. Largest kept file 16.5 MB. Slug `undersong`. | Done 2026-11-29. https://github.com/istaivan/undersong. `09156cbc`. 1437 files. Package version `0.68.0`. |
| 27 | Spiracle. 833.2 MB kept. One file over 100 MB stays on disk: `polyasset_archive/polyasset/bundle.pax` at 194.0 MB. | Waiting. |
| 28 | Rider of the Nine Planes. 1,046.1 MB kept. Largest kept file 20.2 MB. | Waiting. |
| 29 | Epic AI MegaJam, 4,403.7 MB, and NoText, 5,890.4 MB. Epic is over the 2 GB push limit and every itch zip is over 100 MB. NoText stops on `assets_src/papers/pergamon1910.pdf` at 98.9 MB, and its itch zips are over 100 MB. Not a ten: folders with `live/` and neither `package.json` nor `VERSION` stay refused, and none is a lone zip. | Stopped for this batch. |

## Field notes

- **2026-11-29 — undersong, captures left on disk.** What this tree did: no `productName`, no `VERSION` file. Package version `0.68.0`. Slug `undersong`. The commit title is the folder name. First commit `09156cbc` is `Publish Thatgamejam02 piece of music thatgamecompany November 2026 0.68.0.` Stage reported 1437 files. Kept 336.3 MB. Largest kept file `JasonGraceTheme.wav` at 16.5 MB. `tools/_capture*` was about 1.3 GB and stayed on disk, which is why the two 109.9 MB capture wavs are not in the commit and did not need a per-file omit. `live/index.html` is the game, so the itch zip, `*_FULL.zip`, and `*ARCHIVE_FULL.zip` stayed on disk. A `.partial` file stayed on disk. `GITREPADD_MISSING.md` says that. Push exited 0. `worker.err` has no GH001. No tool change.

- **2026-11-29 — Rosebud Cat Blaster I, the page rather than the zips.** What this tree did: no `productName`, no `VERSION` file. Package version `5.55.0`. Slug `its-time-to-get-catty`. First commit `bdb0a429` is `Publish Rosebud Cat Blaster 2025-06-27 5.55.0.` Stage reported 888 files. Kept 229.5 MB. Largest kept file `live/assets/music/dogship.wav` at 21.8 MB. `live/index.html` is present, so the itch zip stayed ignored, and so did `*_FULL.zip` and `*ARCHIVE_FULL.zip`. Unfinished `.partial-FAILED` downloads stayed on disk. `tools/_capture*` is about 59 GB and stayed on disk, with `_release*`, `_runtime*`, `_smoke*`, and `_perf`. `GITREPADD_MISSING.md` says that. The capture directory checked after the commit is still on D:\. Push exited 0. `worker.err` has no GH001. No further tool change on this run. Shelf of the writer that published it: `prior versions\2026-11-29-omit-and-itch\`.

- **2026-11-29 — files GitHub will reject, and the itch zip as a last resort.** What was wrong before: any kept file over 95 MB stopped the run. That treated an unfinished `.partial-FAILED` download, a `dist-v*` desktop pack, Unreal `DerivedData`, and a single file over 100 MB as if they were the same kind of problem. A visitor can still play the page when those are left on disk. What changed: `.partial` and `.partial-FAILED` are ignored and described as unfinished downloads, not as missing game files. `dist-v*` is ignored like `dist-desktop`. `DerivedData` is ignored like `DerivedDataCache`. Folders named `_capture*`, `_release*`, `_runtime*`, `_smoke*`, and `_perf` stay on disk. Cat Blaster I's `tools/` captures are about 59 GB and are not the page. A folder directly under `Packaged/` is judged like one under `promo/`, and `PLAY_v0_65` counts as version 0.65. A file over 100 MB is left on disk, listed in `GITREPADD_MISSING.md`, and kept out of the commit. A file from 95 MB to 100 MB still stops the run. When the tree has no playable page, one complete `-itch.zip` at or under 100 MB can be the published download. `*_FULL.zip` and `*ARCHIVE_FULL.zip` stay on disk in that case. They are not the fallback. A playable page means every zip stays ignored. Shelf of that writer, after Cat Blaster I pushed with it: `prior versions\2026-11-29-omit-and-itch\`.

- **2026-11-29 — Penguin, the last of this ten.** What this tree did: same shape as Wording Well. No `VERSION` file, no `productName`. Package version `27.0.8`. Slug `flight-of-the-flightless`. First commit `1f39a9b` is `Publish Penguin Game BU-GD Game 2026-04-10 27.0.8.` Stage reported 2762 files. Kept 845.2 MB. Push exited 0. `worker.err` has `GH001` for `live/polyasset/bundle.pax` at 70.38 MB. That is the 50 MB recommendation. The file stays in ordinary git. Old trees are their own gitignore lines, including `pre-Claude versions/` and the v1.25, v1.99, v2.99, v7.86, and v21.10 folders. No tool change on this run. This ten is done. Step 25, a kept file over 95 MB, waits.

- **2026-11-29 — a directory that is only a zip.** What was wrong before: `*.zip` is ignored, so a game brought back as one zip would publish nothing, and the marker check would stop first because `package.json` and `VERSION` are inside the zip. What changed: when the game directory has exactly one entry and that entry is a zip, gitrepadd unpacks it in place before the marker check. One wrapper folder is lifted. The zip stays on disk and stays ignored. An entry that escapes the directory, or that would overwrite a path, stops the run. Anything else stays packed. The first cut of the wrapper lift treated a top folder named `..` as a wrapper and would have unpacked a hostile `../escape.txt` entry under the game directory. The escape check now runs before that lift, and `..` is never a wrapper. A temp zip proved four cases: a `Game/` wrapper lands `VERSION` at the root and the zip stays, a second file means no unpack, `../escape.txt` is refused and nothing is written outside, and an entry named the same as the zip is refused so the zip is not overwritten. Checked the same day: no game folder is a single zip. Imaginary Game Jam 04-2026 has six asset zips and a subfolder, so it is not this case and it was not unpacked. Shelf: `prior versions\2026-11-29-lone-zip\`.

- **2026-11-29 — Damnatio Memoriae.** What this tree did: same shape as Wording Well. No `VERSION` file, no `productName`. Package version `3.00.0`. Slug `damnatio-memoriae`. First commit `23f772c` is `Publish AI Browser Jam 5 Torch October 2026 Damnatio Memoriae 3.00.0.` Stage took about 85 seconds and reported 1737 files. Push of the 745.3 MB tree exited 0. Largest kept file 7.4 MB. No tool change.

- **2026-11-29 — Rosebud Cat Blaster II, create after the UTF-8 fix.** What this tree did: same shape as Wording Well. No `VERSION` file, no `productName`. Package version `4.32.0`. Slug `getting-even-cattier`. First commit `23a53d4` is `Publish Rosebud Cat Blaster II 2025-11-02 4.32.0.` Stage reported 1295 files. Kept 483.4 MB. Largest kept file 21.8 MB. `source code versions/` is its own gitignore line. Remote create returned created, not HTTP 400. No tool change on this run.

- **2026-11-29 — The Machinist's Boots, HTTP 400 on create.** What was wrong before: `Invoke-WebRequest` in Windows PowerShell 5.1 sends a string body in the ANSI code page when the content type does not say UTF-8. This `package.json` description contains an em dash (U+2014) and a multiplication sign (U+00D7). GitHub returned HTTP 400, and the response stream was empty, so the STOP line had no reason. The local commit had already been made. A POST of the same JSON as UTF-8 bytes returned 201, so https://github.com/istaivan/the-machinists-boots exists and is empty. What changed: the tool sends the JSON as UTF-8 bytes with `charset=utf-8`, and it reads `ErrorDetails.Message` when the stream is empty. The follow-up run found the repository, had nothing new to commit, and pushed `3c91086`. `GITREPADD DONE (8/8)`. Stage on that run was 0 files. The first stage had been 622 files. Gitignore lists `The_Machinists_Boots_v1.00_original/` and `promo/v3.00`, `promo/v4.60`, `promo/v5.00`, `promo/v5.40`. `promo/v5.55` stays. No files were removed. Shelf of that writer, after Cat Blaster II created cleanly with it: `prior versions\2026-11-29-utf8-create\`.

- **2026-11-29 — Anjin Bay.** What this tree did: same shape as Wording Well. No `VERSION` file, no `productName`. Package version `4.10.0`. Slug `anjin-bay`. First commit `28d1f11` is `Publish Anjin Bay Themed Horror 25 due 08-31-2026 4.10.0.` Stage reported 4647 files. Kept 402.9 MB. Largest kept file 14.2 MB. No tool change.

- **2026-11-29 — Wording Well, a wide tree.** What this tree did: same shape as SPEED Micro Jam. No `VERSION` file, no `productName`. Package version `2.46.0`. Slug `wording-well`. First commit `3ea2c1d` is `Publish Wording Well AI Jam October 2026 2.46.0.` Stage took about 108 seconds and reported 6910 files, with a heartbeat every 15 seconds. Push of the 359.9 MB tree exited 0. Largest kept file 27.6 MB. No tool change.

- **2026-11-29 — Tidal Genesis, VERSION over a shorter package version.** What this tree did: same shape as Clover. No `productName`. Package version `4.5.0`, `VERSION` file `4.50`. First commit `72d6b97` is `Publish Tidal Genesis Micro Jam 058 May 2026 4.50.` Slug `tidal-genesis`. Stage reported 434 files. Kept size from the survey was 324.7 MB. Largest kept file 24.4 MB. No tool change.

- **2026-11-29 — Supa Dupa AI Jam, productName and a VERSION file.** What this tree did: same shape as SlapJam. `productName` is `The Pointer Never Returns Until It Does`. `VERSION` is `0.59` and package version is `0.59.0`, so the commit uses `0.59`. Slug `the-pointer-never-returns-until-it-does`. First commit `e10db2a`. Stage reported 366 files. Kept 215.4 MB. Largest kept file 8.5 MB. No tool change.

- **2026-11-29 — SPEED Micro Jam 62.** What this tree did: same shape as Hu-Nam. No `VERSION` file, no `productName`. Package version `8.17.0`. Slug `glacier-aid-call`. First commit `2f676ab` is `Publish SPEED Micro Jam 62 2026-07-31 8.17.0.` Stage reported 2018 files. Kept 203.5 MB. Largest kept file 33.5 MB, under the 50 MB warning. No tool change.

- **2026-11-29 — next ten, remeasured, FluxWobble first.** What this batch is: a fresh walk with the same skip and archive rules, unpublished trees only, smallest kept size first, and only trees whose largest kept file is under 95 MB. FluxWobble has no `package.json`. `VERSION` is `4.00`. The slug is the folder, `fluxwobble-july-2025`. First commit `a44e882` is `Publish FluxWobble July 2025 4.00.` Stage reported 296 files. `old versions/` is its own gitignore line. No file tripped the 50 MB warning. No tool change. Folders that have a `live/` tree and neither `package.json` nor a `VERSION` file are not in this ten: Archipelago Zero, Grok Multifile Frozen Tetris, March of the 72 demons II, Occult Penthouse, PuddleFish Saga, Token Jam, Vampire Hunter Galactica II. gitrepadd refuses a tree with neither marker.

- **2026-11-29 — the first archive line was glued onto `back-issues/`.** What was wrong before: the gitignore block is a PowerShell here-string, and that string stops before the closing `"@`. `back-issues/` had no newline, so the first detected archive path was written on the same line (`back-issues/early Rosebud versions/`, and the same shape on the other games). Git does not treat that as the real folder, so the old tree was eligible to commit. Games with no archive directory glued the end marker on instead (`back-issues/# --- end gitrepadd ---`), which also means the plain `back-issues/` rule was not its own line. What changed: the writer adds a newline when the block does not already end with one, then appends each archive path. The next run on a game that already committed the glued path takes it out of the index with `git rm --cached` and checks that the files are still on disk. Chiral's follow-up `30df680` reported `28 files, 26 obsolete paths left on disk`. A separate check of those 26 removed paths found 0 missing, and `.gitignore` has `Chiral_Mirror_v1.64 plus music index-root/` on its own line. Shelf of the fixed writer: `prior versions\2026-11-29-archive-newline\`. Still no force-push, so the first commit keeps the blobs. Tracked when this was found: Write This Down `writeThisDown v0.50` 18 files, Life Of Rixlor `life_of_rixlor_v1.22.01_full_A` 72, Faithful or Fickle `promo/v12.24` 46, Clover Delve `clover_delve_v3.62 bugfix` 24, Chiral Mirror `Chiral_Mirror_v1.64 plus music index-root` 26. Cask, Meaty Tesseract, The Vibe Shift, and Wyrm Blaster had the glued line and 0 of those paths still tracked. Super Free and Hu-Nam had the end marker glued and no lost archive path. Follow-up commits after the fix, each with 0 missing on disk: Write This Down `e914d08` removed 18, Life Of Rixlor `237caa0` removed 72, Faithful or Fickle `e9f63fb` removed 46, Clover Delve `cd2478e` removed 24. Gitignore repaired with nothing left to untrack: Cask of Amontillado `6bdcab1`, Meaty Tesseract `dd9884c`, The Vibe Shift `bfdb68d`, Wyrm Blaster `55ed509`, Super Free `05a68f1`, Hu-Nam `a21055c`. The ten smallest are published. Step 14 waits.

- **2026-11-29 — Chiral Mirror, a file over the GitHub recommendation.** What this tree did: same title rule as Clover. `package.json` name `chiral-mirror`, no `productName`, package version `3.2.0`, `VERSION` file `3.02`. First commit `f2ae770` is `Publish Chiral Mirror latest-ver-only 3.02.` Stage reported 295 files. Preflight passed: nothing kept was over 95 MB. Push exited 0. `worker.err` is the usual `LF will be replaced by CRLF` list, plus `remote: warning: File ue5/Content/DataTables/ImportStaging/Polyasset/Audio/pa_sound_soundtrack_mix.wav is 54.93 MB` and `GH001: Large files detected`. That warning is the 50 MB recommendation. It is not the 100 MB block, and it is not a reason to turn on Git LFS. The wav stays in ordinary git. The v1.64 tree in that same commit is the glued-line bug above, not a decision to publish an old version.

- **2026-11-29 — Clover Delve, VERSION file and package.json together.** What was wrong before: the version rule had been proved on trees that had only one of the two. SlapJam has both, and its `VERSION` `0.50` already beat package `0.50.0`, but that tree also had a `productName`. What this tree did: `package.json` name `clover-delve`, `productName` empty, package version `4.25.0`, and a `VERSION` file that says `4.25`. First commit `49c2678` is `Publish Clover Delve St Patricks Day WyrmBlaster II 4.25.` The title is the folder. The number is the file. Stage reported 348 files. Kept size from the survey was 34.7 MB. No tool change.

- **2026-11-29 — Faithful or Fickle, VERSION only.** What this tree did: same shape as Life Of Rixlor. No `package.json`. `VERSION` `12.30`. Repo `faithful-or-fickle-latest-ver-only`. Commit `176091a`. Kept 31.4 MB, 487 files. No tool change.

- **2026-11-29 — Wyrm Blaster.** What this tree did: same shape as Hu-Nam. Slug `wyrm-blaster`. First commit `666324b` `Publish Wyrm Blaster November 2025 4.50.0.` Kept 28.9 MB. Largest kept file 10.6 MB. No tool change.

- **2026-11-29 — The Vibe Shift.** What this tree did: same shape as Hu-Nam and Meaty Tesseract. Slug `the-vibe-shift`. First commit `c2f2aa0` `Publish The Vibe Shift - Latent Space Feb 2026 3.50.0.` Kept 25.0 MB. No tool change.

- **2026-11-29 — Meaty Tesseract.** What this tree did: same shape as Hu-Nam. No `productName`, no `VERSION` file, package version `3.20.0`, slug `meaty-tesseract`, folder title on the first commit `8f25865`. Kept 22.1 MB. No tool change.

- **2026-11-29 — Life Of Rixlor, VERSION only.** What was wrong before: the VERSION-only path had been proved on Cask, which is a large tree with old copies. What this tree did: no `package.json`, `VERSION` `1.34`, kept 17.2 MB, no old-version folders to skip. Repo name is the folder turned into a slug, `life-of-rixlor-latest-ver-only`, because there is no `package.json` `name`. Commit `6794462`. No tool change. The words `latest-ver-only` stay in the name. They are part of the folder, not a suffix the tool should strip.

- **2026-11-29 — Return To Castle Hu-Nam, folder title on the first commit.** What was wrong before: the folder-title rule had only been proved on a second commit. What this tree did: no `productName`, no `VERSION` file, package version `5.50.0`, slug `return-to-castle-hu-nam`. First commit `f98eccc` was `Publish Return To Castle Hu-Nam April 2026 5.50.0.` Kept size 12.7 MB. No tool change.

- **2026-11-29 — Write This Down, no productName.** What was wrong before: if `package.json` had a `name` and no `productName`, the commit title used that slug. This tree's first commit was `f52ba4f` `Publish write-this-down 0.87.0.` There is no `VERSION` file, so `0.87.0` came from `package.json`. What changed: the repository name stays `name`. The commit title is `productName` when it exists, and the folder name when it does not. The landing-pad commit uses the folder name.

- **2026-11-29 — Super Free AI Game Jam #2, a folder name with `#`.** What was wrong before: the next batch had not been ordered by the size gitrepadd would actually upload, and a `#` in a path can split an unquoted command. What this tree did: kept size 6.7 MB, 117 files, no file over 95 MB. `package.json` name `the-abacus-is-always-on-patrol`, title from productName, `VERSION` `0.59`. Commit `bb72410`. `GITREPADD DONE https://github.com/istaivan/the-abacus-is-always-on-patrol.git (8/8)`. The `#` in `Super Free AI Game Jam #2 11-14-2026` survived because the launcher quotes the path. No tool change. The next nine, smallest first, are on the roadmap.

- **2026-11-29 — preservation is the game, not a freeze on the utility.** What was wrong before: "do not delete" could be read as forbidding gitrepadd from maintaining itself, its process files, or the git index. The dictate is narrower. The game's files on the drive stay untouched. The utility still updates its own script and playbook, rewrites the gitignore block it owns, deletes the logs and temp lists it created, and pushes.

- **2026-11-29 — additive only, after Cask of Amontillado.** What was wrong before: the first Cask publish committed old version folders and old promo sets, because the ignore list did not know about them. The follow-up took those paths out of the GitHub tip with `git rm --cached`. That edit is easy to misread as a delete of the source. What the disk check showed: commit `1375167` stopped tracking 581 paths, and all 581 files were still on `D:\` (0 missing, 26.6 MB of those tracked files). The old folders also still hold media that was never committed. `Claude versions (post Rosebud's 2.50)` was already an empty directory. Nothing on the drive was removed. What changed: the tool refuses `git clean` and `git rm` without `--cached`. After an index-only removal it checks that every path is still on disk and stops if one is missing. Process files the tool created are cleaned so they do not pile up: its logs, and `gitrepadd-untrack-*.txt` left in TEMP. That cleanup is part of the job. It is not a delete of source. The job is to add the latest tree to GitHub.

- **2026-11-29 — first create, SlapJam 3 One Button.** What was wrong before: detach had only been proved on a repository that already existed, and the stage pre-note said "git add of the source and the Opus tracks", which is one game's audio. What this tree did: the folder had no `.git`. `package.json` `"name"` is `up-and-to-the-right` and `"productName"` is `Up And To The Right`. `"private": true` is the npm flag. The `VERSION` file says `0.50`, so the commit uses that and not `package.json` `0.50.0`. gitrepadd recorded `safe.directory` for that one folder, ran `git init -b main`, wrote `.gitignore`, staged 441 files, committed `df78739` (`Publish Up And To The Right 0.50.`), created the public repository, and pushed. `GITREPADD DONE https://github.com/istaivan/up-and-to-the-right.git (8/8)`. Stage ran about 19 seconds and wrote one heartbeat. Push ran about 16 seconds and wrote one heartbeat. `worker.err` is a long list of `LF will be replaced by CRLF` lines plus the push ref. That is `core.autocrlf`. It is not a failed step, and the sources were not rewritten. The premise file was committed. The GitHub repository is public. What changed in the tool after this run: the stage pre-note now says "git add of the tree". The run itself printed the old line. `prior versions\2026-11-29-slapjam-create\` was copied in the same minute and already contains the new line, so it is not a byte copy of the process that was running.

- **2026-11-29 — pid line and exit file, on the landing-pad push.** What was wrong before: the proving run printed a blank pid and left `worker.exit` empty. The console still read `$p.Id` after the launcher stopped creating that object, and `echo 0>file` is a stdin redirect in `cmd`. What changed: the console prints the WMI process id, and the bat writes the code with `> file echo %ERRORLEVEL%`. The next detached run printed pid 155760, `worker.exit` was 0, staged 1 file, and pushed commit `dd13393` (`Update Someone Has Inevitably Forgotten Tuesday 0.83.`). `GITREPADD DONE (8/8)`. Shelf of that fixed tool: `prior versions\2026-11-29-pid-and-exit\`.

- **2026-11-29 — detached checklist, proved on Someone Has Inevitably Forgotten Tuesday.** What was wrong before: `gitrepadd` ran in the calling session, so a CLI sat on the whole publish, and there was no checklist. The first detach redirected the worker's output through the parent and then returned. This CLI keeps its commands in a kill-on-close job, so that child was reaped on the way out. The reap landed on the first call that waited, the GitHub API. Status stopped at `remote api` (7/8). `worker.err` was empty and there was no STOP line. The same script, run in the foreground, finished `GITREPADD DONE (8/8)`, and a hidden web request on its own also got HTTP 200, so the API call was not the fault. `` `e `` is not an escape in Windows PowerShell 5.1, so the first color lines were the letters `e[1;31m`. What changed: eight steps write `(X/8)` to `_out\gitrepadd\STATUS.txt`, with a red pre-note before preflight, stage, and push. The worker is started with `Win32_Process.Create`. `cmd.exe` owns the logs. Progress is silenced so a hidden window cannot throw on the progress bar. A trap writes STOP if the worker throws. Credential fill reads both pipes at once. Color uses character 27. The proving run's console line printed a blank pid, because it still read `$p.Id` after the launcher stopped using that object. The pid file had 205424. `worker.exit` was empty, because `echo 0>file` is a stdin redirect in `cmd`. Both of those are fixed in the tool after the snapshot below. The detached proving run itself: nothing new to commit, the repository already existed, the push was already up to date, `GITREPADD DONE https://github.com/istaivan/someone-has-inevitably-forgotten-tuesday.git (8/8)`. Shelf: `prior versions\2026-11-29-detached-publish\`. That copy is the publisher that finished the run, including the blank pid line and the empty exit file.

- **2026-11-29 — the playbook, after the first publish.** What was wrong before: the tool could publish, and the measured rules lived only in `LEARNINGS.md`. Nothing told the next CLI to fold the next game back into the tool. polyitch and polyasset already had that order ("every game is a recursion, not just every stumble", 2026-08-13) and the counterweight (`prior versions`, snapshot after a good run). gitrepadd had neither. The command now prints the recursion line when it finishes. This playbook is the doctrine. `LEARNINGS.md` points here. The shelf folder `prior versions\2026-11-29-first-publish` is the tool from before this note. Landing pad for the first game: its `_playbooks\GITREPADD_PLAYBOOK.md`.

- **2026-11-29 — first publish, Someone Has Inevitably Forgotten Tuesday.** What was wrong before: the folder was not a git repository, `gh` was not installed, and Git Credential Manager had no git login for `istaivan`. A stored `istaivan.copilot-cli` target looked like a GitHub login and is not one. Drive D: does not record ownership, so the first `git init` succeeded and the next `git config --local` reported that it was not a repository. The first credential read passed `safe.directory` unquoted, the path has spaces, and the read returned nothing even though the login had just been cached. The tree also contains files GitHub will refuse (the table above). What changed: `gitrepadd` logs in through the browser once, pins the git username, marks that one folder safe, writes the ignore block, refuses an oversized file the ignore missed, creates the public repo with no seed README, and pushes. The public repository is https://github.com/istaivan/someone-has-inevitably-forgotten-tuesday on `main`. A second run, with the three jam-page lines updated, found the repository already there and fast-forwarded. 667 files in the first commit, 80 of them Opus, the premise file included, no exe, zip, mp4, mp3, or ogg.
