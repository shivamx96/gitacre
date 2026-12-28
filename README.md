<p align="center">
  <img src="website/assets/app-icon.png" alt="gitacre app icon" width="112" height="112">
</p>

<h1 align="center">gitacre</h1>

<p align="center">
  <strong>Your Git work, one glance away.</strong><br>
  A native macOS menu-bar app for local changes, linked worktrees, and pull requests.
</p>

<p align="center">
  <strong>Gitacre is no longer maintained.</strong><br>
  Existing installs can still be used. The source code and past releases are available on GitHub.
</p>

<p align="center">
  <a href="https://gitacre.shivamx96.com">Project archive</a>
  ·
  <a href="https://github.com/shivamx96/gitacre/releases">Past releases</a>
  ·
  <a href="release-notes/1.0.0-beta.4.md">Release notes</a>
</p>

<p align="center">
  <img src="website/assets/screenshots/gitacre-pending.png" alt="gitacre showing repositories with unfinished work" width="460">
</p>

gitacre keeps the Git work that needs your attention close at hand—without making you open a terminal. Choose the folders where your repositories live and gitacre quietly monitors them from the menu bar.

## What it shows

- **Pending local work:** staged, modified, untracked, conflicted, ahead, behind, and stashed states in one compact list.
- **Linked worktrees:** every checkout stays grouped beneath its repository, with branch-level status and direct actions.
- **Pull requests:** review requests and PRs opened by you, using the GitHub CLI session already active on your Mac.
- **Quick actions:** reveal a checkout in Finder, open it in your preferred terminal, or visit its remote repository.
- **A native macOS experience:** keyboard navigation, automatic background refresh, launch at login, light and dark appearances, and a global Option-Command-G shortcut.

## Install a past release

1. Choose a build from [Past releases](https://github.com/shivamx96/gitacre/releases) and download its disk image.
2. Open the disk image and drag `gitacre` into Applications.
3. Launch gitacre, open Settings, and choose the folders that contain your repositories.
4. Look for the gitacre icon in the menu bar, or press Option-Command-G.

The Pull Requests view is optional. To use it, install the [GitHub CLI](https://cli.github.com/) and sign in with `gh auth login`. Local repository monitoring works without GitHub or network access.

## Requirements

- macOS 14 Sonoma or later
- Apple silicon or Intel Mac
- Apple’s system Git (`/usr/bin/git`), provided by Xcode or its Command Line Tools
- GitHub CLI only for the optional Pull Requests view

## Private by construction

Repository scanning happens locally. For pull requests, gitacre invokes the official GitHub CLI and reuses its active `github.com` session; it does not read or store your authentication token.

Repository scans never fetch or write. Ahead and behind counts reflect the remote-tracking references already present on your Mac.

## Build from source

Building gitacre requires an Xcode toolchain with Swift 6.1 or newer, matching [`Package.swift`](Package.swift). Check the selected toolchain with `swift --version`.

```sh
git clone https://github.com/shivamx96/gitacre.git
cd gitacre
scripts/build-app.sh
open build/gitacre.app
```

The build script creates a universal app for Apple silicon and Intel, signed locally for development. For a faster build targeting only your Mac, use `scripts/build-app.sh debug`.

For a development run without creating an app bundle:

```sh
swift run Gitacre
```

Run the test suite with:

```sh
swift test
```

## Project resources

- The project archive and its screenshots live in [`website/`](website/).
- The signing, notarization, and packaging process is documented in [`docs/RELEASING.md`](docs/RELEASING.md).
- [Issue history](https://github.com/shivamx96/gitacre/issues) on GitHub.

### Background refresh

Startup, explicit Refresh controls, settings changes, and the 15-minute discovery
backstop walk monitored roots. Filesystem paths outside known repositories schedule
one trailing discovery: no sooner than 60 seconds after the previous discovery,
with a one-second settling window when already overdue. More events do not push
that deadline back. New clones therefore appear within about a minute plus scan
time. Edits in known worktrees refresh their repository immediately, even when the
same batch also schedules discovery. Dropped-event/root-change flags immediately
refresh known repositories and schedule discovery to repair the list.

The watcher ignores Git metadata churn except `HEAD`, `index`, `ORIG_HEAD`,
`MERGE_HEAD`, `CHERRY_PICK_HEAD`, `REVERT_HEAD`, `BISECT_LOG`, `packed-refs`,
`logs/refs/stash`, and the `rebase-merge/`, `rebase-apply/`, `refs/`, and `worktrees/`
subtrees. Git `*.lock` paths are ignored; ordinary worktree files remain visible.
Creation/removal of the `.git` entry itself remains an invalidation. The 60-second
status timer runs only when the FSEvents stream is inactive, and retries starting
it. Wake and manual refresh still run regardless of freshness.

Opening the panel skips local refresh when a non-stale publication is under 30
seconds old, and skips GitHub when a successful fetch is under 120 seconds old.
GitHub polling remains every five minutes. Missing origins and unborn HEADs are
remembered in memory until discovery; missing origins are rechecked then. An
unborn-HEAD memo only skips `log` while status still reports an unborn branch, so
a first commit or a linked worktree with commits is visible immediately. No new
persistent cache or periodic diagnostic writes are introduced.

### Performance diagnostics

Settings → Advanced → **Export performance…** saves a versioned JSON snapshot.
Recording is always in memory: the newest 2,000 fixed-shape events plus session
aggregates. Nothing is periodically written to disk. Restarting the app starts a
new session. Export before quitting, ideally immediately after reproducing a spike.

The timeline records local refresh triggers, requested/selected scope, queued and
combined requests, scan completion, superseded results, publication, GitHub refresh
lifecycle, Git/CLI commands, filesystem batches, panel visibility, sleep/wake, and
refresh settings. `requestID` correlates work; `relatedRequestID` connects a queued
request to the active or pending request. Coalesced work retains the earliest
request's ID, trigger and timestamp, so completion totals are attributed to that
first trigger; individual incoming triggers remain visible as request/queue events.

Event fields are deliberately fixed and contain no paths, URLs, branch names,
arguments, output, or file contents. Repository/worktree identifiers are
process-randomized Swift hashes, stable only within that process; they are not
cryptographic anonymization. No growing repository identity map is retained.
The existing **Copy report** remains a separate configuration report.

Reading an export:

- `aggregates` keys are `event.trigger.command`; counters and duration histograms
  cover the entire session, even after timeline entries have been overwritten.
- `overwritten` reports discarded timeline entries; `sequence` preserves order.
- `cpu` is `getrusage` CPU seconds at export time for this process and for every
  reaped child process (git, gh). It is the only CPU measure in the file and is
  still not energy; GPU, disk, and wake-up costs need external tools.
- `requested.discovery` and `started.discovery` describe the requested scope;
  `completed.discovery` is the scope that actually ran. The worker upgrades a
  status refresh to discovery when it has no baseline for the configuration.
- Discovery `selected.duration` covers the root walk and one `rev-parse` per
  checkout before per-repository work starts; `selected.worktrees` is the number
  of checkouts that walk found and `selected.count` the repositories selected.
  `completed.count` and `worktrees` describe the resulting full snapshot.
  `completed.commandCount` counts subprocesses in that scan, including discovery.
  `completed.failed` means at least one repository reported a scan failure.
- Filesystem `count` means unique paths in a delivered batch, not raw OS events.
  `insideGitDirectory` counts paths inside a `.git` directory (index, refs, logs
  written by Git or an IDE); `unmatched` counts paths outside known repositories;
  `rescan` indicates OS flags requiring recovery. `ignored` counts filtered paths;
  `refreshed` indicates a batch selecting immediate status work. `discovery` means
  discovery was scheduled, not that a scan ran for every batch. Session aggregates
  add `totalIgnored`, `fullyIgnoredBatches`, `refreshedBatches`, and `discoveries`;
  use `completed.*.none.discoveries` to count actual discovery scans.
- Queue/start `count` is waiting callers, not concurrent scans. There is at most
  one active scan and one pending combined scan. `superseded` means a worker result
  was discarded; its `relatedRequestID` usually equals its own `requestID` because
  the follow-up re-runs under the earliest ID. `publicationSkipped` means an
  individual UI caller was obsolete; with coalesced callers only the newest one
  publishes, so one `published` event follows several `publicationSkipped` events.
- `published.duration` measures earliest request/batch delivery to model publication,
  including queueing and superseded scans. It is not physical-write-to-screen latency.
  `changed: false` identifies publications with unchanged repository data.
- GitHub: `githubRequested` starts a load; `githubQueued` is a caller that arrived
  while one was active (`relatedRequestID` is the active load) and collapses into a
  single follow-up that runs under the earliest queued ID. `githubCompleted` carries
  elapsed time, `commandCount` (`gh` calls including detail batches), `count` rows,
  and `failed` when the CLI was unavailable or reported an error. `githubPublished`
  measures earliest caller to model publication; `githubSkipped` means a newer
  configuration made the result obsolete. Commands with trigger `detail` are
  on-demand PR detail loads for visible rows and have no lifecycle events.
- Duration bucket upper bounds are 10ms, 50ms, 100ms, 500ms, 1s, 5s, 30s, then infinity.
  Durations and `uptime` use the awake-time monotonic clock, which does not advance
  while the Mac sleeps. Command durations are elapsed time, **not CPU time**;
  concurrent command durations can exceed total scan time (`scanConcurrency` is the
  subprocess width). Command `exitStatus` is `-1` when the child could not be
  launched or was terminated after a timeout.
- Standalone CLI commands outside any lifecycle, such as a `git init` from tests,
  have no request context.

Run `swift test --filter PerformanceDiagnosticsTests` for ring eviction, concurrent
recording, context propagation, export, classification and command failure checks.
