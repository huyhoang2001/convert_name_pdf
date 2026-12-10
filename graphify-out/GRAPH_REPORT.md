# Graph Report - B6H_ew  (2026-12-10)

## Corpus Check
- 166 files · ~154,922 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .ico 13, (none) 5, .css 3)

## Summary
- 2062 nodes · 5143 edges · 126 communities (84 shown, 42 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 204 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `107ea256`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Calendar Shard Storage and Delta Indexes
- storage.rs
- Calendar Workspace, Scheduling and Alerts
- AppHandle
- Component Release Planning and Package Assembly
- update_runner.rs
- Chat Assistant Rust Backend and Session Cancellation
- Chatbot Conversation State and Knowledge Base
- Word Document Commands and Template Storage
- Secured Register UI and Text Rules
- Translation Language Selection and STT Reconciliation
- Signature and Translation Register Table Types
- Workbook Formatting Constants and Regression Cases
- Copies Register Forms and Sequence Management
- Frontend Data Models and Shared UI State
- Signed Catalog Sequence and Update Notices
- Wordcraft Build Script and Artifact Fingerprinting
- Excel Row Reconciliation and Duplicate Preservation
- word-fidelity-smoke.mjs
- Application Settings and User Preferences
- WordWorkspace.tsx
- Update Activation State and Runtime Lifecycle
- Excel Register Business Rules and Worksheet Transforms
- Tauri Application Windows and Security Configuration
- PDF Job Inputs and Run Guard State
- DOCX Package Parsing and Serialization
- Word Ruler, Tabs and Page Setup
- NPM Build Scripts and Component Commands
- KeyStatus
- Value
- set_cell
- End-to-End Update Verification Harness
- word-font-fallback.test.mjs
- signed_generation
- DOCX Page Numbering and XML Attributes
- Release Change Detection and Version Selection
- Package Manifest and Dependency Inventory
- Update Package Download, Staging and Activation
- Verified Release Asset Discovery
- Frontend Editor and Spreadsheet Dependencies
- Storage Selectors and Chat Key Settings
- Wordcraft Protocol, Codec and Failure Handling
- count.rs
- Wordcraft Cache Lifecycle and Scan Tests
- Desktop File Drop and Workbook Import Bridge
- TypeScript Compiler Configuration
- @docx-editor.dev/i18n
- Developer Release and Installation Guidance
- validate_labels
- ref_node_assert
- Frontend Performance Measurement Harness
- Online Update Discovery Verification
- Value
- Word Print Layout and Page Snapshots
- WebView Entry and Wordcraft Smoke Tests
- Update Discovery Backoff and History
- Release Signing Incident Analysis and Evidence
- Frog Reaction Asset Set
- ref_node_fs
- validate_manifest
- Translation Autocomplete, Language and STT Diagnostics
- Production Signing Workflow Trust Configuration
- Release Workflow Jobs and Concurrency
- Production Signing Authorization Inputs
- Release Workflow Toolchain and Cache Setup
- create
- Release Workflow Execution Steps
- Value
- Versioned Changelog Entries
- Translation and Signature STT Parity Findings
- parse_secured_range
- Tauri Capability and Permission Manifest
- lib.rs
- Windows Release Workflow Overview
- query_calendar_at
- mark_runtime_ready
- ReadPageOverview.tsx
- Frog Direction and Pose Sprites
- Windows Store Tile Icon Artwork
- copiesWords.ts
- HTML Root and React Mount Point
- README: Secure File Selection and Preflight
- Windows Tile Icon Artwork
- Repository Agent and Release Preservation Instructions
- README: PDF Scan and Number Grouping Behavior
- Release Notes for B6H 3.0.9
- State
- IBM Plex Sans License
- Application Icon Resource
- B6H App Mark: Interlocking Circles
- date_part
- B6H Rust Core Package Metadata
- Update Runner Rust Package Metadata
- Portable Update Rollback Guidance
- Default Home Favorites
- Secured Text Threshold Declarations
- Register Recency Threshold Declarations
- High-Resolution App Icon Artwork
- Small App Icon Artwork
- Tauri App Icon Artwork
- Square 150 App Tile Artwork
- Square 284 App Tile Artwork
- Square 30 App Tile Artwork
- Square 310 App Tile Artwork
- Square 71 App Tile Artwork
- Square 89 App Tile Artwork
- Windows Store Logo Artwork
- validate_calendar
- react
- get_update_runtime_status

## God Nodes (most connected - your core abstractions)
1. `App()` - 74 edges
2. `import()` - 56 edges
3. `load()` - 45 edges
4. `changes()` - 33 edges
5. `replace()` - 33 edges
6. `full()` - 32 edges
7. `base()` - 30 edges
8. `save_signature()` - 30 edges
9. `data()` - 29 edges
10. `item()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `STT và quyền sở hữu hàng` --references--> `applyTranslationSttReconciliation()`  [INFERRED]
  docs/translation/TRANSLATION_STT_LANGUAGE_AUTOCOMPLETE_REPORT.md → src/ui.tsx
- `STT và quyền sở hữu hàng` --references--> `saveTranslationFile()`  [INFERRED]
  docs/translation/TRANSLATION_STT_LANGUAGE_AUTOCOMPLETE_REPORT.md → src/ui.tsx
- `get_staged_updates()` --references--> `PackageInfo`  [INFERRED]
  src-tauri/src/lib.rs → src-tauri/src/modular_update.rs
- `discover_online_updates()` --references--> `CatalogPackage`  [INFERRED]
  src-tauri/src/lib.rs → src-tauri/src/modular_update.rs
- `App()` --calls--> `ChatKeySettings()`  [EXTRACTED]
  src/ui.tsx → src/ChatKeySettings.tsx

## Import Cycles
- 1-file cycle: `src-tauri/src/storage.rs -> src-tauri/src/storage.rs`

## Hyperedges (group relationships)
- **Frog Character Pose and Expression Variations** — public_frog_directions_frog_character, public_frog_directions_pose_variations, public_frog_directions_facial_expressions [EXTRACTED 1.00]
- **Safe PDF Run Pipeline** — readme_preview_before_run, readme_backup_first_rule, readme_original_file_preservation, readme_duplicate_preflight [EXTRACTED 1.00]
- **Windows Portable Release Pipeline** — github_workflows_release_tag_version_check, github_workflows_release_npm_tests, github_workflows_release_portable_build, github_workflows_release_github_release [EXTRACTED 1.00]

## Communities (126 total, 42 thin omitted)

### Community 0 - "Calendar Shard Storage and Delta Indexes"
Cohesion: 0.08
Nodes (102): append(), base(), benchmark_index_delta_saves(), benchmark_legacy_and_shards(), board_done_window_is_72_hours_and_history_stays_queryable(), board_includes_active_events_across_years_and_upgrades_old_summaries(), build_shards(), byte_rollover_and_recent_done_keep_cross_year_access() (+94 more)

### Community 1 - "storage.rs"
Cohesion: 0.10
Nodes (28): apply_completion_transition(), BOARD_DONE_MS, board_done_visible(), board_visibility_uses_exact_elapsed_72_hours(), calendar_category_counts(), CALENDAR_FILE, CALENDAR_LOCK, category_counts_include_zeroes_and_count_items_in_one_result() (+20 more)

### Community 2 - "Calendar Workspace, Scheduling and Alerts"
Cohesion: 0.06
Nodes (60): boardDoneVisible(), classifyDeadline(), countOverdue(), dateNumber(), deadlineClockChanged(), DeadlineWarning, Item, itemDeadline() (+52 more)

### Community 3 - "AppHandle"
Cohesion: 0.10
Nodes (31): check_for_updates(), clear_copies_cache(), clear_signature_cache(), download_online_update(), export_copies_workbook(), export_register_workbook(), export_secured_workbook(), export_translation_workbook() (+23 more)

### Community 4 - "Component Release Planning and Package Assembly"
Cohesion: 0.07
Nodes (57): classifyChangedPaths(), compareVersions(), currentInputs(), jsonAt(), knownTags(), latestTag(), nextPatch(), option() (+49 more)

### Community 5 - "update_runner.rs"
Cohesion: 0.07
Nodes (39): apply(), clear_install(), clear_readiness_markers(), clear_recovery(), commit_transaction(), copy_tree(), file_version(), finish_commit() (+31 more)

### Community 6 - "Chat Assistant Rust Backend and Session Cancellation"
Cohesion: 0.10
Nodes (23): accepted_request(), ask(), blocked(), cancel(), cancellation_before_request_registration_is_retained_once(), CancellationRegistry, CANCELLATIONS, CancelRegistration (+15 more)

### Community 7 - "Chatbot Conversation State and Knowledge Base"
Cohesion: 0.09
Nodes (40): answerQuestion(), blockedQuestion(), copiesFields, indexedFaqs, moduleFaqs, normalizeQuestion(), oneEditAway(), rankFaqs() (+32 more)

### Community 8 - "Word Document Commands and Template Storage"
Cohesion: 0.07
Nodes (55): decode_pdf(), duplex_for_mode(), installed_printer_capabilities_have_the_bridge_shape(), MAX_PRINT_PDF_BYTES, printer_capabilities(), printers(), refeed_preferences(), refeed_preferences_accept_only_supported_orientations() (+47 more)

### Community 9 - "Secured Register UI and Text Rules"
Cohesion: 0.10
Nodes (35): isRegisterSaveShortcut(), fee(), Props, SearchText(), SecuredRegisterTable(), shown(), dateKey(), duplicateSecuredNumbers() (+27 more)

### Community 10 - "Translation Language Selection and STT Reconciliation"
Cohesion: 0.10
Nodes (23): STT và quyền sở hữu hàng, App(), applyTranslationSttReconciliation(), changeTranslationSttMode(), clearTranslationCache(), confirmTranslationDuplicate(), displayReport(), doPreview() (+15 more)

### Community 11 - "Signature and Translation Register Table Types"
Cohesion: 0.13
Nodes (34): @tanstack/react-virtual, formatRegisterDate(), parseRegisterDate(), canEnterSignatureFee(), emptyRow(), headerKeys, keys, money() (+26 more)

### Community 12 - "Workbook Formatting Constants and Regression Cases"
Cohesion: 0.05
Nodes (35): B_EN, B_KEYS, B_VI, C_ALIASES, C_KEYS, C_VI, concise_translation_language(), concise_translation_language_pair() (+27 more)

### Community 13 - "Copies Register Forms and Sequence Management"
Cohesion: 0.11
Nodes (30): classifyChatError(), blankCopiesRow(), copiesSuggestions(), decrementCopiesCount(), isCopiesSaveShortcut, amount(), blankSheet(), CopiesApi (+22 more)

### Community 14 - "Frontend Data Models and Shared UI State"
Cohesion: 0.06
Nodes (35): ChatKeySettings(), ChatKeyStatus, CopiesSheet, folderPathsFromDrop(), defaultHomeFavorites, sidebarHomeFeatures(), toggleHomeFeatureFavorite(), SignatureSheet (+27 more)

### Community 15 - "Signed Catalog Sequence and Update Notices"
Cohesion: 0.06
Nodes (32): BUNDLED_FRONTEND_VERSION, BUNDLED_WORDCRAFT_VERSION, cache_note(), CANCEL_IMPORT, CatalogSequence, ComponentSequence, core_readiness_requires_the_active_transaction_identity(), CORE_VERSION (+24 more)

### Community 16 - "Wordcraft Build Script and Artifact Fingerprinting"
Cohesion: 0.10
Nodes (33): addImportVersions(), addVersion(), built, checkPath, deployed, directoryBytes(), executableHash(), filesUnder() (+25 more)

### Community 17 - "Excel Row Reconciliation and Duplicate Preservation"
Cohesion: 0.18
Nodes (36): copies_import_supports_old_address_row_and_save_keeps_other_sheets(), copies_template_uses_sample_layout_settings_and_grows_rows(), d01_delete_extra_removes_the_physical_row_and_keeps_the_canonical_record(), d02_delete_base_promotes_the_first_survivor_to_the_original_slot(), d03_delete_last_record_keeps_stt_and_preserves_template_formula(), d04_d05_delete_all_duplicates_in_either_order_keeps_one_empty_slot(), d06_d07_multiple_duplicate_survivors_are_preserved_once(), d08_delete_extra_preserves_a_genuine_missing_slot() (+28 more)

### Community 18 - "word-fidelity-smoke.mjs"
Cohesion: 0.31
Nodes (7): evaluate(), invoke(), page, pending, send(), socket, wait()

### Community 19 - "Application Settings and User Preferences"
Cohesion: 0.10
Nodes (30): chatbot_visible(), destination_path(), destinations(), empty_pre_version_favorites_migrate_but_saved_empty_favorites_stay_empty(), ensure_home_favorites(), favorite_save_round_trips_without_touching_word_template_settings(), first_read_migrates_legacy_settings_without_dropping_other_values(), home_favorites() (+22 more)

### Community 20 - "WordWorkspace.tsx"
Cohesion: 0.09
Nodes (32): @docx-editor.dev/react@^2.33.0, @docx-editor.dev/react, WordWorkspace, RecentDocument, SaveWordInput, SaveWordResult, TemplateEntry, wordBridge (+24 more)

### Community 21 - "Update Activation State and Runtime Lifecycle"
Cohesion: 0.11
Nodes (17): language(), API, BUSY, check(), check_inner(), compares_release_versions_and_rejects_invalid_executables(), confirm(), is_exe() (+9 more)

### Community 22 - "Excel Register Business Rules and Worksheet Transforms"
Cohesion: 0.18
Nodes (26): apply_duplicate_stt_rules(), apply_translation_excel_rules(), auto_fit_uses_full_matrix_when_first_row_is_merged(), cell(), clear_business_cell(), date_display(), decorate(), has_business_value() (+18 more)

### Community 23 - "Tauri Application Windows and Security Configuration"
Cohesion: 0.07
Nodes (28): debugApplicationIdSuffix, app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl (+20 more)

### Community 24 - "PDF Job Inputs and Run Guard State"
Cohesion: 0.12
Nodes (25): absolute_dir(), backup_precedes_output_and_sources_survive(), build(), copy_phase(), copy_verified(), Destinations, FileEntry, fmt() (+17 more)

### Community 25 - "DOCX Package Parsing and Serialization"
Cohesion: 0.17
Nodes (25): attr(), blankWordDocument(), canonical(), checkDocxOpen(), checkDocxOutput(), checkDocxRoundTrip(), checkDocxSave(), descendants() (+17 more)

### Community 26 - "Word Ruler, Tabs and Page Setup"
Cohesion: 0.29
Nodes (12): Alignment, alignments, Guide, measure(), RulerControls(), moveTabStop(), putTabStop(), removeTabStop() (+4 more)

### Community 27 - "NPM Build Scripts and Component Commands"
Cohesion: 0.07
Nodes (27): scripts, build, build:frontend-update, build:installer, build:installer:core-test, build:installer:offline, build:installer:test, build:native (+19 more)

### Community 28 - "KeyStatus"
Cohesion: 0.19
Nodes (15): entry(), environment_key(), KeyStatus, missing_key_status(), remove(), reports_environment_fallback(), resolve(), save() (+7 more)

### Community 29 - "Value"
Cohesion: 0.21
Nodes (25): append_copies(), append_register(), append_secured_register(), apply_secured_rules_to_sheets(), apply_translation_rules_to_sheets(), build_register_book(), copy_total(), custom() (+17 more)

### Community 30 - "set_cell"
Cohesion: 0.18
Nodes (22): apply_row_locators(), calamine_register_parsers_match_previous_import_payloads(), canonicalize_import(), header_candidates(), mark_secured_array_formula(), numeric_stt(), register_number(), save_secured() (+14 more)

### Community 31 - "End-to-End Update Verification Harness"
Cohesion: 0.09
Nodes (18): baseEnv, data, distribution, exe, install, local, profile, root (+10 more)

### Community 33 - "signed_generation"
Cohesion: 0.17
Nodes (23): activation_readiness_and_interrupted_startup_restore_safe_generations(), ActivationJournal, active_asset(), active_asset_at(), append_history(), checked_runtime_file(), Manifest, ManifestFile (+15 more)

### Community 34 - "DOCX Page Numbering and XML Attributes"
Cohesion: 0.20
Nodes (18): @docx-editor.dev/core, attr(), Attribute, changePageNumbers(), insertPageNumberField(), is(), Node, pageField() (+10 more)

### Community 35 - "Release Change Detection and Version Selection"
Cohesion: 0.10
Nodes (20): B6H_BASE_TAG, B6H_BASE_VERSION, B6H_CORE_CHANGED, B6H_CORE_VERSION, B6H_EXPECTED_COMPONENTS, B6H_FRONTEND_CHANGED, B6H_FRONTEND_VERSION, B6H_ONLINE_DISCOVERY_SMOKE (+12 more)

### Community 36 - "Package Manifest and Dependency Inventory"
Cohesion: 0.11
Nodes (23): author, description, devDependencies, fflate@0.8.3, @tauri-apps/cli@^2.12.4, @types/node@latest, @types/react@latest, @types/react-dom@latest (+15 more)

### Community 37 - "Update Package Download, Staging and Activation"
Cohesion: 0.20
Nodes (20): clear_staging(), download_online_update(), import_package(), imports_existing_signed_packages_into_isolated_staging(), is_newer_than_active(), mark_runtime_ready(), PackageInfo, process_lock() (+12 more)

### Community 38 - "Verified Release Asset Discovery"
Cohesion: 0.16
Nodes (19): approved_url(), Catalog, catalog_asset_names(), CatalogPackage, classify_http_failure(), discover_verified_catalog(), DiscoveryFailure, get_response_bytes() (+11 more)

### Community 39 - "Frontend Editor and Spreadsheet Dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @docx-editor.dev/core@^2.33.0, @docx-editor.dev/editor-api@2.33.0, @floating-ui/react@^0.27.20, page-mascot@^0.1.0, react@latest, react-dom@latest, react-markdown@^10.1.0 (+7 more)

### Community 40 - "Storage Selectors and Chat Key Settings"
Cohesion: 0.21
Nodes (11): Dirs, Feedback, StorageManager(), T, WordSettingsPanel, checkMessageKey, DestinationKind, Key (+3 more)

### Community 41 - "Wordcraft Protocol, Codec and Failure Handling"
Cohesion: 0.21
Nodes (14): fontConfiguration(), decodeDocx(), encodeDocx(), EditorAccess, Tab, FailureKind, Pending, WordcraftEditor (+6 more)

### Community 42 - "count.rs"
Cohesion: 0.24
Nodes (5): Group, report(), reports_missing_numbers_in_both_languages(), Scan, scan()

### Community 43 - "Wordcraft Cache Lifecycle and Scan Tests"
Cohesion: 0.18
Nodes (12): applyCleanup(), assertIdle(), candidates, categoryFor(), limitGiB, main(), root, scanCache() (+4 more)

### Community 44 - "Desktop File Drop and Workbook Import Bridge"
Cohesion: 0.16
Nodes (7): @tauri-apps/api@^2.12.4, @tauri-apps/plugin-dialog@^2.8.4, @tauri-apps/api, @tauri-apps/plugin-dialog, desktopApi, listenForFolderDrops(), workbookFilter

### Community 45 - "TypeScript Compiler Configuration"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+6 more)

### Community 46 - "@docx-editor.dev/i18n"
Cohesion: 0.50
Nodes (3): @docx-editor.dev/i18n@^2.33.0, @docx-editor.dev/i18n, viDocx

### Community 47 - "Developer Release and Installation Guidance"
Cohesion: 0.14
Nodes (9): Developer release maintenance, Hotfix revision candidates (local implementation; publication gated), Incremental release flow, Local checks and preserved runtime, Signing identity, B6H installation and updates, Install, Updates and recovery (+1 more)

### Community 48 - "validate_labels"
Cohesion: 0.22
Nodes (11): copies_business_settings_are_validated_as_bounded_strings(), copies_defaults(), copies_defaults_fill_legacy_settings_but_keep_explicit_blanks(), read(), save_selector_settings(), save_signature_settings(), selector_settings(), signature_settings() (+3 more)

### Community 49 - "ref_node_assert"
Cohesion: 0.11
Nodes (11): exceljs@^4.4.0, exceljs, ExcelJS, translationHeaders, saveCalendarBackup(), formatFooterDate(), msUntilNextLocalDay(), applyRegisterExcelFormatting() (+3 more)

### Community 50 - "Frontend Performance Measurement Harness"
Cohesion: 0.19
Nodes (10): call(), evaluate(), ExcelJS, invoke(), measure(), page, pending, require (+2 more)

### Community 51 - "Online Update Discovery Verification"
Cohesion: 0.17
Nodes (9): env, expected, install, invoke(), local, page(), profile, setup (+1 more)

### Community 52 - "Value"
Cohesion: 0.06
Nodes (34): calendar_rebuild_status(), default_destinations(), get_calendar_data(), get_destinations(), get_home_favorites(), get_recent_word_documents(), get_secured_sheets(), get_selector_settings() (+26 more)

### Community 54 - "Word Print Layout and Page Snapshots"
Cohesion: 0.27
Nodes (10): copiedStyles(), PageSize, PageSnapshot, printDocxPages(), PrintPageSource, printPageStyles(), releaseEditorFocus(), snapshotPage() (+2 more)

### Community 55 - "WebView Entry and Wordcraft Smoke Tests"
Cohesion: 0.22
Nodes (9): appData, evaluate(), page, pending, projectRoot, send(), smokeDir, socket (+1 more)

### Community 56 - "Update Discovery Backoff and History"
Cohesion: 0.27
Nodes (11): atomic_write(), current_backoff(), discover_online_updates(), DiscoveryBackoff, format_retry_time(), persist_failure(), persist_rate_limit(), replace_state() (+3 more)

### Community 57 - "Release Signing Incident Analysis and Evidence"
Cohesion: 0.20
Nodes (9): Báo cáo nguyên nhân gốc: ký phát hành B6H v3.0.3 và v3.0.4, Bằng chứng và dòng thời gian, Các bước chính xác để tiếp tục v3.0.4, Có thể dùng lại khóa và cách phát hành cũ không?, Kết luận, Nguồn tài liệu GitHub, Phạm vi và giới hạn xác minh, Tệp thay đổi (+1 more)

### Community 58 - "Frog Reaction Asset Set"
Cohesion: 0.20
Nodes (10): Blushing Happiness, Dizziness, Frog Reaction Sticker Set, Happy Expression, Laughter, Love Expression, Sleepiness, Sparkling Delight (+2 more)

### Community 59 - "ref_node_fs"
Cohesion: 0.08
Nodes (21): args, result, root, target, backup, call(), evaluate(), files (+13 more)

### Community 60 - "validate_manifest"
Cohesion: 0.27
Nodes (10): compares_component_versions_without_accepting_malformed_values(), compares_release_revisions_without_changing_component_semver(), core_satisfies(), next_major(), only_offers_versions_newer_than_the_active_component(), rejects_incompatible_core_and_contract_versions(), release_version_cmp(), validate_catalog_with_key() (+2 more)

### Community 61 - "Translation Autocomplete, Language and STT Diagnostics"
Cohesion: 0.22
Nodes (8): Autocomplete “Enter information”, Báo cáo nguyên nhân và sửa lỗi Translation STT, ngôn ngữ, autocomplete, Còn vướng, Cặp ngôn ngữ, Kiểm thử và xác minh, Kết luận, Nguyên nhân và thay đổi, Tệp đã sửa/thêm

### Community 62 - "Production Signing Workflow Trust Configuration"
Cohesion: 0.22
Nodes (9): B6H_RELEASE_TAG, B6H_UPDATE_TRUST_ROOTS, GH_TOKEN, release, env, environment, if, runs-on (+1 more)

### Community 63 - "Release Workflow Jobs and Concurrency"
Cohesion: 0.25
Nodes (7): concurrency, cancel-in-progress, group, jobs, name, permissions, contents

### Community 64 - "Production Signing Authorization Inputs"
Cohesion: 0.17
Nodes (12): default, description, required, type, authorize_production_signing, release_tag, on, workflow_dispatch (+4 more)

### Community 65 - "Release Workflow Toolchain and Cache Setup"
Cohesion: 0.22
Nodes (9): with, cache, fetch-depth, key, node-version, path, ref, restore-keys (+1 more)

### Community 67 - "create"
Cohesion: 0.22
Nodes (9): create(), dropped_folder_with_multiple_workbooks_returns_a_clear_error(), existing_register_saves_format_native_dates_and_preserve_text_dates(), importing_a_dropped_folder_uses_its_only_workbook_without_a_picker(), save_error_code(), save_register(), State, translation_and_signature_workbooks_use_day_first_date_format() (+1 more)

### Community 68 - "Release Workflow Execution Steps"
Cohesion: 0.29
Nodes (7): steps, id, if, name, run, shell, uses

### Community 69 - "Value"
Cohesion: 0.12
Nodes (26): apply_category_changes(), calendar_data(), calendar_rebuild_status(), cancel_calendar_rebuild(), clear_secured(), clear_signature_records(), clear_translations(), default_destinations() (+18 more)

### Community 70 - "Versioned Changelog Entries"
Cohesion: 0.33
Nodes (5): [2.0.21] - 2026-11-16, [2.0.22] - 2026-11-17, Changelog, Fixed, Verified

### Community 71 - "Translation and Signature STT Parity Findings"
Cohesion: 0.33
Nodes (5): Confirmed workbook evidence, Implementation, Remaining blocker, Translation STT parity implementation, Validation results

### Community 72 - "parse_secured_range"
Cohesion: 0.24
Nodes (16): calamine_has_business_value(), calamine_has_cell_content(), calamine_indexed_rows(), calamine_merge_span(), calamine_range_cell(), date_text(), date_text_parses_excel_serial_times_and_day_first_dates(), matching_register() (+8 more)

### Community 73 - "Tauri Capability and Permission Manifest"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 74 - "lib.rs"
Cohesion: 0.05
Nodes (8): count_scan(), create_word_template(), discover_online_updates(), get_staged_updates(), get_update_history(), import_word_template(), list_word_templates(), scan()

### Community 75 - "Windows Release Workflow Overview"
Cohesion: 0.40
Nodes (5): GitHub Release Publication, npm Test Suite, Portable App Build, Release Tag Version Check, Windows Portable Release Workflow

### Community 76 - "query_calendar_at"
Cohesion: 0.28
Nodes (17): calendar_size_limit_checks_the_actual_pretty_bytes_before_replacing_file(), category_rename_and_delete_include_records_outside_the_queried_range(), indexed_changes_keep_order_append_new_items_and_validate_before_writing(), json_incremental_updates_preserve_unknown_fields_and_reject_stale_writes(), json_range_queries_keep_historical_overlap_and_board_hides_expired_done(), legacy_done_observation_is_distinct_from_actual_completion(), legacy_json_is_backed_up_before_first_write(), normalize_legacy_completions() (+9 more)

### Community 78 - "ReadPageOverview.tsx"
Cohesion: 0.47
Nodes (6): readPageColumns(), shouldShowPrintOverview(), clonePreviewPage(), copyCanvases(), Preview(), ReadPageOverview()

### Community 79 - "Frog Direction and Pose Sprites"
Cohesion: 0.83
Nodes (4): Frog Direction Sprite Sheet, Frog Facial Expressions, Green Frog Character, Frog Pose Variations

### Community 80 - "Windows Store Tile Icon Artwork"
Cohesion: 0.50
Nodes (4): Overlapping Circular Motif, Dark Green Square Background, Square 142x142 Logo Icon, Teal and Gold Palette

### Community 81 - "copiesWords.ts"
Cohesion: 0.27
Nodes (8): amountInWords(), englishOnes, englishTens, englishTriplet(), englishUnits, vietnameseOnes, vietnameseTriplet(), vietnameseUnits

### Community 82 - "HTML Root and React Mount Point"
Cohesion: 0.67
Nodes (3): B6H HTML Entry Point, src/main.tsx Module Entry, React Root Element

### Community 84 - "Windows Tile Icon Artwork"
Cohesion: 0.67
Nodes (3): Interlocking Circular Motif, Abstract Orbital Logo, Teal and Yellow Palette

### Community 88 - "State"
Cohesion: 0.22
Nodes (8): open_external_word_document(), open_path(), open_recent_word_document(), preview(), read_report(), run_pdf(), save_count_report(), save_word_document()

### Community 94 - "date_part"
Cohesion: 0.40
Nodes (5): calendar_date(), date_part(), history_range_query_keeps_items_that_overlap_window(), overlaps_range(), recurrence_overlaps_range()

### Community 124 - "validate_calendar"
Cohesion: 0.53
Nodes (6): calendar_accepts_optional_category_colors_and_legacy_data(), calendar_accepts_unicode_and_valid_records(), calendar_rejects_duplicate_ids_and_invalid_status(), calendar_rejects_invalid_or_unknown_category_colors(), valid(), validate_calendar()

### Community 125 - "react"
Cohesion: 0.11
Nodes (19): react, react-dom, FullSizeDataView(), DropEvent, DropPosition, Props, RegisterFolderDropTarget(), loadHistory() (+11 more)

## Knowledge Gaps
- **46 isolated node(s):** `BOARD_DONE_MS`, `defaultHomeFavorites`, `FREQUENT_THRESHOLD`, `RECENT_DAYS`, `b6h` (+41 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 620 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Calendar Workspace, Scheduling and Alerts`, `Package Manifest and Dependency Inventory`, `Component Release Planning and Package Assembly`, `Frontend Editor and Spreadsheet Dependencies`, `Chatbot Conversation State and Knowledge Base`, `Secured Register UI and Text Rules`, `Storage Selectors and Chat Key Settings`, `Signature and Translation Register Table Types`, `Desktop File Drop and Workbook Import Bridge`, `Copies Register Forms and Sequence Management`, `Frontend Data Models and Shared UI State`, `ReadPageOverview.tsx`, `Wordcraft Protocol, Codec and Failure Handling`, `WordWorkspace.tsx`, `Word Ruler, Tabs and Page Setup`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `load()` (e.g. with `secured_edits_can_change_number_and_require_confirmation_for_a_duplicate()` and `signature_save_does_not_replace_a_workbook_locked_without_delete_access()`) actually correct?**
  _`load()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `BOARD_DONE_MS`, `defaultHomeFavorites`, `FREQUENT_THRESHOLD` to the rest of the system?**
  _46 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Calendar Shard Storage and Delta Indexes` be split into smaller, more focused modules?**
  _Cohesion score 0.07964601769911504 - nodes in this community are weakly interconnected._
- **Why does `App()` connect `Translation Language Selection and STT Reconciliation` to `Calendar Workspace, Scheduling and Alerts`, `Component Release Planning and Package Assembly`, `Chatbot Conversation State and Knowledge Base`, `Storage Selectors and Chat Key Settings`, `Secured Register UI and Text Rules`, `Signature and Translation Register Table Types`, `Desktop File Drop and Workbook Import Bridge`, `Copies Register Forms and Sequence Management`, `Frontend Data Models and Shared UI State`, `WordWorkspace.tsx`, `react`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `storage.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.10037878787878787 - nodes in this community are weakly interconnected._
- **Why does `exceljs` connect `ref_node_assert` to `Frontend Performance Measurement Harness`, `Signature and Translation Register Table Types`, `Package Manifest and Dependency Inventory`, `Frontend Data Models and Shared UI State`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._