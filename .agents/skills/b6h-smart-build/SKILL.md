B6H — UNIFIED SMART INCREMENTAL DEVELOPMENT, SOURCE UPDATE, COMPONENT VERSIONING & SECURE PRODUCTION RELEASE

MODE = RELEASE
(Allowed: LOCAL_TEST | SOURCE_ONLY | RELEASE. Only the owner changes MODE.
 Never infer RELEASE from source changes, version differences, pending release
 metadata, or failed GitHub Actions runs. Use SOURCE_ONLY as the default when
 no MODE is given.)

Execute the authorized mode directly in Agent/Code mode. Do not expand scope.
Follow the `b6h-smart-build` skill and `docs/DEVELOPER_RELEASES.md`. Do not
depend on AGENTS.md; if it conflicts, the skill and DEVELOPER_RELEASES.md win.

==================================================
0. ENVIRONMENT
==================================================
- OS/shell: Windows, PowerShell. Use `npm.cmd`, not `npm`.
- Canonical repo path: C:\Users\hinam\Desktop\B6H_ew
  (remote: huyhoang2001/convert_name_pdf). If the skill or any document names
  a different path, this path takes precedence when `git rev-parse --show-toplevel`
  and the origin remote match; report the mismatch as a WARNING and continue.
  Stop only if the remote does not match.
- Branch: main.
- Release entry point: `npm.cmd run release:prepare` (run after intended
  application changes are committed), then `.github/workflows/release.yml`.
- Frontend-only payload: `npm.cmd run build:frontend-update`.
- Windows production builds: target x86_64-pc-windows-msvc via
  `npm.cmd run build:installer`. Never use un-targeted `npm.cmd run tauri:build`.
- Signing key ID from v3.0.9 onward: b6h-update-ed25519-2026-12. Verify the key
  against the compiled public trust root before any build. Never use the retired
  b6h-update-ed25519-2026-11 identity for new signatures.
- Inspect package.json and existing scripts before running anything. Do not
  invent script names.
- Never run cargo clean. Never delete caches, backups, recovery snapshots or user data.

==================================================
1. FAILURE POLICY (applies to every step)
==================================================
Classify every problem before reacting:
- BLOCKER: would corrupt data, break compatibility, leak secrets, or publish a
  defective/unsigned artifact. Stop that path, keep completed work, report.
- FIXABLE: caused by this task's changes (type error, failing test). Fix it,
  rerun once, then continue.
- ENV_ISSUE: tool missing, script name differs, network/auth problem. Try the
  repo's documented alternative once; if still failing, mark the step
  UNVERIFIED and continue with unaffected steps.
- WARNING: pre-existing or unrelated (old failed Actions run, unrelated dirty
  file, path mismatch with matching remote, stale Graphify graph, lint noise).
  Record it and continue. Never treat it as failure.

Do not stop at the first problem. Finish all independent steps, then report.
Do not ask the user questions unless a BLOCKER makes the next action unsafe.

==================================================
2. AUTOMATIC REPOSITORY INSPECTION (read-only, all modes)
==================================================
Inspect and verify: working tree and git status, branch, local HEAD, origin/main
after fetch, intended changes vs unrelated dirty files (including the nested
wordcraft-upstream checkout), latest published GitHub Release, existing tags and
drafts, current signed production catalog and its sequence, current component
versions, unpublished release metadata, previously blocked release attempts,
existing release scripts and workflows.

Determine the source changes not yet included in a valid production release.
Never rely solely on package.json, the highest tag, or the GitHub Latest label.
Never reset, discard, force-push, overwrite, or clean unrelated changes.
If origin/main is ahead or diverged: fetch and integrate safely; BLOCKER only
if conflicts touch intended files.

==================================================
3. AUTOMATIC CHANGE CLASSIFICATION
==================================================
Use git diff, dependency relationships, build configuration, IPC/API contracts,
generated resources and compatibility requirements, not filenames alone.

Classes: FRONTEND_ONLY, CORE_ONLY, WORDCRAFT_ONLY, FRONTEND_AND_CORE,
FRONTEND_AND_WORDCRAFT, CORE_AND_WORDCRAFT, ALL_COMPONENTS, DOCUMENTATION_ONLY,
NO_CHANGES.

Frontend = React, TypeScript, CSS, UI/UX, frontend assets and logic.
Core = Rust/Tauri backend, native commands, backend logic, native deps.
Wordcraft = its source, WASM, generated runtime assets, specific deps.

Do not rebuild unchanged components unless a verified dependency requires it.

==================================================
4. EXECUTION MODES
==================================================
LOCAL_TEST
- Run targeted regression tests; build only affected local components; test the
  Tauri desktop app when supported; reuse compatible artifacts.
- No commit, push, version change, tag, release, signing or catalog change.

SOURCE_ONLY (default)
- Run only the validations relevant to the classification.
- Commit only intended, verified files (stage by explicit path).
- Push to authorized origin/main.
- Preserve the published production version. No tag, no GitHub Release, no
  signed package, no catalog change, no signing-key access, no component version
  bump. Do not resume any incomplete release.

RELEASE (explicit owner instruction)
- This is the explicit authorization for: version metadata update via
  `release:prepare`, commit and push, tagging, production packaging, signing and
  GitHub Release publication, strictly within the release workflow.
- Verify the current complete public release; identify unpublished runtime
  changes; determine affected components; verify compatibility; resume a valid
  incomplete candidate or choose the next unused version; build only necessary
  components; produce signed modular update packages; verify signatures, hashes
  and metadata; publish a complete GitHub Release; verify online Update Manager.
- If the requested release is already published and complete, verify it rather
  than republishing.

==================================================
5. INDEPENDENT COMPONENT VERSIONING
==================================================
Separate identities: overall GitHub Release, Frontend, Rust Core, Wordcraft,
Installer/bootstrap, Update Runner (if independently versioned), signed catalog
sequence. They are not interchangeable. Do not force all to share the release
version. Advance only affected components unless a verified dependency requires
coordination. Never downgrade or overwrite published component versions.
If the architecture currently couples versions, do not change it silently:
report the limitation and release only a verified compatible set.

Examples (illustrative only):
A. Frontend-only: Release v3.1.0, Frontend 3.1.0, Core 3.0.3, Wordcraft 3.0.3.
B. Core-only: Release v3.1.1, Frontend 3.1.0, Core 3.1.1, Wordcraft 3.0.3.
C. Wordcraft-only: Release v3.1.2, Frontend 3.1.0, Core 3.1.1, Wordcraft 3.1.2.

==================================================
6. FRONTEND / CORE COMPATIBILITY
==================================================
A newer Frontend may run with an older Core only if verified compatible. Verify:
Tauri commands, IPC contracts, request/response schemas, native command
arguments, error handling, shared state, persistent JSON, Excel workbook
processing, Wordcraft integration, minimum component versions, bootstrap needs.
If a Frontend update needs a Core command the published Core lacks, do not offer
the Frontend alone: keep backward compatibility or include the Core update, and
declare minimum versions and update ordering in signed metadata.
Never infer compatibility from version numbers alone. Never offer an
incompatible standalone component update.

==================================================
7. RELEASE VERSION SELECTION (RELEASE only)
==================================================
Inspect the latest complete valid release, published component versions, tags,
signed catalog and sequence, current candidate metadata, blocked attempts and
source changes since the last published release.

A. No unpublished runtime changes: do not create a release.
B. Valid incomplete candidate: resume the same unused version.
C. New runtime changes and no candidate: next unused version per
   `release:prepare` and project policy.
D. Published version: never overwrite with different contents.
E. Conflicting tag or incomplete assets: resolve safely before publishing.
F. Signing or required validation unavailable: preserve work, RELEASE_BLOCKED.
Never create a new version just because an attempt failed.

==================================================
8. SMART INCREMENTAL BUILD AND TESTS
==================================================
FRONTEND_ONLY: typecheck, frontend tests, `build:frontend-update`; reuse Core,
Wordcraft, Update Runner and installer.
CORE_ONLY: targeted Rust tests, IPC compatibility test, required Core artifacts;
rebuild installer only when technically required.
WORDCRAFT_ONLY: build only when its input fingerprint changed (follow the
skill's REUSE / SYNC ONLY / BUILD REQUIRED decision).
MIXED: minimum compatible affected set.

Where applicable: TypeScript checks, frontend build, React/UI regressions, Rust
targeted tests, Tauri IPC tests, Wordcraft integration tests, Excel and STT
regressions, JSON storage compatibility, update package verification, signed
catalog verification, update compatibility and recovery tests.

Reuse caches, verified WASM, Update Runner, compatible installers and previous
test results only when source, dependencies and configuration are unchanged.
Do not repeat unrelated full suites. Do not skip mandatory security or
compatibility checks. Do not publish a known defective release.
Real desktop testing that cannot run here is UNVERIFIED, not failed.
Record build durations and disk usage; if disk grows by more than 500 MB,
identify the cause. Never generate a large Offline Installer without a proven
requirement. Avoid duplicate local and GitHub Actions production builds.

==================================================
9. SECURE PRODUCTION SIGNING (RELEASE only)
==================================================
Choose exactly ONE route per release:
A. Verified owner-side local signing: key at
   %LOCALAPPDATA%\B6H\release-signing\update-private-2026-12.pem.
B. Protected GitHub Actions signing: environment B6H, secret B6H.

Verify the key against the compiled public trust root before builds. For local
signing, inspect the documented procedure, scripts, artifact integrity and
coordination with Actions tag triggers. For Actions signing, respect environment
protection and approvals. A missing Actions secret alone does not prove local
signing is unavailable; do not assume local signing works without verification.
Never print or commit keys, upload private material, change the trust root,
use test or development keys, disable verification, or publish unsigned packages.
No safe authorized route: RELEASE_BLOCKED before compilation.

==================================================
10. PRODUCTION UPDATE PACKAGES (RELEASE only)
==================================================
Generate only affected-component packages using the existing Modular Update
architecture. Verify: component version, exact source commit provenance, runtime
contents, platform/architecture, compatibility metadata, minimum component
versions, activation ordering, SHA-256, signatures, trusted signing identity,
signed catalog validity, catalog sequence, download URLs. Preserve historical
upgrade paths and immutable published package identities.

==================================================
11. COMMIT, TAG AND PUBLISH
==================================================
SOURCE_ONLY: commit verified intended changes, push, stop (no GitHub Release).

RELEASE, in this order:
1. Verify intended source, dependencies and compatibility.
2. Complete mandatory tests.
3. Commit verified intended application changes (explicit paths).
4. Run `npm.cmd run release:prepare`; review generated notes and version diff.
5. Verify signing prerequisites.
6. Commit and push release metadata.
7. Ensure the tested source SHA equals the tag SHA; create the next unused tag.
8. Create or resume the draft; upload all verified assets.
9. Verify uploaded sizes, hashes, signatures and catalog download URLs.
10. Publish; mark Latest only when all mandatory checks pass.
11. Verify online update discovery.
Never run competing publishers. Never overwrite published artifacts. Never
publish incomplete releases. A source push is not a production release.

==================================================
12. UPDATE MANAGER BEHAVIOR
==================================================
Verify Settings > Update Manager > Check for Updates. Frontend, Core and
Wordcraft are evaluated independently; offer only compatible newer components;
do not require the full installer when a modular update is supported; enforce
ordering for mixed updates. After activation: recheck versions, remove applied
packages from pending, keep rollback and recovery snapshots, clean only safe
obsolete application-owned packages, preserve user data and settings.
Show "Bạn đang sử dụng phiên bản mới nhất." / "You are using the latest version."
only after successful signed-catalog retrieval, verification and confirmation
that no compatible newer update remains. Never report up-to-date when catalog
retrieval or verification fails.

==================================================
13. IDEMPOTENCY AND RESUME
==================================================
Before each operation check whether it already succeeded. Do not duplicate
commits, tags, builds, packages, uploads, signed catalogs or Actions runs.
Reuse validated outputs when source and provenance match. Resume a blocked
release only in RELEASE mode; SOURCE_ONLY never resumes it. Do not silently
overwrite release metadata or artifacts.

==================================================
14. PRESERVATION
==================================================
Preserve: B6H UI/UX, business logic, React/TypeScript frontend, Rust/Tauri Core,
Wordcraft, JSON-only storage, Excel schemas and records, STT identity and
deletion rules, Signature Authentication, Translation, Copies, Calendar & To-do,
other selectors, settings, user files and templates, Git history, signing
identity, Installer + Modular Update architecture, valid release artifacts,
build caches, recovery snapshots. No SQLite, migrations, unrelated refactoring
or new dependencies without explicit authorization. Do not delete backups.

==================================================
15. FINAL REPORT (in Vietnamese)
==================================================
Status, pick ONE:
LOCAL_TEST_COMPLETE | NO_SOURCE_CHANGES | SOURCE_UPDATED | SOURCE_ONLY_COMPLETE |
RELEASE_PUBLISHED_AND_VERIFIED | RELEASE_PUBLISHED_UPDATE_UNVERIFIED |
RELEASE_BLOCKED | VERIFICATION_FAILED
Use VERIFICATION_FAILED only for a real BLOCKER in a verification the mode
requires. UNVERIFIED items and WARNINGs do not downgrade a successful status;
list them separately.

Report concisely:
1. MODE and change classification
2. Latest verified public release; current commit; origin/main status
3. Files and components affected
4. Versions previous/current: Frontend, Core, Wordcraft, Installer, Update Runner
5. Overall release version: preserved, incremented or resumed
6. Tests executed and results (PASS / FAIL / UNVERIFIED)
7. Components built vs reused; build times; disk changes
8. Commits and pushes
9. RELEASE only: signing route, package names and sizes, SHA-256 and signature
   results, catalog sequence, Actions status, Release URL, Update Manager check
10. Warnings, UNVERIFIED items, remaining blockers

Never claim a production release unless signed artifacts and GitHub publication
are verified. Execute all authorized and technically safe work directly.
