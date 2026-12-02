# Graph Report - B6H_ew  (2026-12-02)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2002 nodes · 5093 edges · 127 communities (88 shown, 39 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 202 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3755393d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- calendar_shards.rs
- word.rs
- CalendarWorkspace.tsx
- release-plan.mjs
- update_runner.rs
- HelpChatbot.tsx
- chat.rs
- lib.rs
- SecuredTransactionPage.tsx
- SignaturePage.tsx
- CopiesPage.tsx
- App
- ui.tsx
- modular_update.rs
- workbook.rs
- build-wordcraft.mjs
- ref_node_fs
- update.rs
- import
- pdf.rs
- save_register_inner
- tauri.conf.json
- storage.rs
- AppHandle
- docx.ts
- package.json
- scripts
- update-e2e.mjs
- Value
- signed_generation
- query_calendar_at
- WordWorkspace.tsx
- env
- updates_dir
- pageNumbers.ts
- discover_verified_catalog
- save
- settings
- WordcraftEditor.tsx
- StorageManager.tsx
- State
- dependencies
- RulerControls.tsx
- Frog Reaction Sticker Set
- bridge.ts
- native-smoke.mjs
- count.rs
- compilerOptions
- B6H Business Rules Document
- build.rs
- Application Icon
- performance-benchmark.mjs
- main.rs
- validate_manifest
- printDocument.ts
- B6H HTML Entry Point
- update.rs
- getUint8ArrayMemory0
- Direct-Child PDF Scanning
- Frog Reaction Sticker Set
- signature-fee.d.ts
- CatalogPackage
- Application Icon
- Application Icon
- release
- api.ts
- word-fidelity-smoke.mjs
- ReadPageOverview.tsx
- release.yml
- Abstract Interlocking Loop Mark
- with
- main.tsx
- State
- Interlocking Circular Logo
- Two-Tone Circular Swirl App Icon
- Application Icon
- Abstract Teal-and-Gold Interlocking Loop Logo
- Logo with interlocking cyan and yellow circular forms on a dark green background
- Teal and Yellow Loop Logo
- Square Application Logo
- Yellow and Teal Interlocking Rings Logo
- Abstract Interlocking Loop Mark
- Store Logo Icon
- Frog Direction Sprite Sheet
- Square 142x142 Logo Icon
- create_word_template
- word-font-fallback.test.mjs
- B6H HTML Entry Point
- Filename and Path Validation
- Abstract Orbital Logo
- AGENTS.md
- Direct-Child PDF Scanning
- RELEASE_NOTES.md
- get_update_runtime_status
- IBM Plex Sans
- Application Icon
- Interlocking Circular Mark
- cancel_update_import
- mark_runtime_ready
- b6h
- b6h-update-runner
- Portable Update Rollback
- defaultHomeFavorites
- FREQUENT_THRESHOLD
- RECENT_DAYS
- Interlocking Circular Logo
- Two-Tone Circular Swirl App Icon
- Application Icon
- Abstract Teal-and-Gold Interlocking Loop Logo
- Logo with interlocking cyan and yellow circular forms on a dark green background
- Teal and Yellow Loop Logo
- Square Application Logo
- Yellow and Teal Interlocking Rings Logo
- Abstract Interlocking Loop Mark
- Store Logo Icon

## God Nodes (most connected - your core abstractions)
1. `App()` - 75 edges
2. `import()` - 58 edges
3. `load()` - 41 edges
4. `changes()` - 34 edges
5. `replace()` - 34 edges
6. `full()` - 33 edges
7. `save_register_inner()` - 32 edges
8. `base()` - 30 edges
9. `save_signature()` - 30 edges
10. `data()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `STT và quyền sở hữu hàng` --references--> `applyTranslationSttReconciliation()`  [INFERRED]
  docs/translation/TRANSLATION_STT_LANGUAGE_AUTOCOMPLETE_REPORT.md → src/ui.tsx
- `STT và quyền sở hữu hàng` --references--> `saveTranslationFile()`  [INFERRED]
  docs/translation/TRANSLATION_STT_LANGUAGE_AUTOCOMPLETE_REPORT.md → src/ui.tsx
- `changeTranslationSttMode()` --calls--> `nextSignatureNumberAfterHighWater()`  [EXTRACTED]
  src/ui.tsx → src/signatureText.mjs
- `fontConfiguration()` --calls--> `decodeDocx()`  [EXTRACTED]
  src/word/docx.ts → src/word/docxCodec.ts
- `formatComponentVersion()` --calls--> `parseReleaseVersion()`  [EXTRACTED]
  src/updateManagerText.mjs → scripts/release-version.mjs

## Import Cycles
- 1-file cycle: `src-tauri/src/storage.rs -> src-tauri/src/storage.rs`

## Hyperedges (group relationships)
- **Frog Character Pose and Expression Variations** — public_frog_directions_frog_character, public_frog_directions_pose_variations, public_frog_directions_facial_expressions [EXTRACTED 1.00]
- **Safe PDF Run Pipeline** — readme_preview_before_run, readme_backup_first_rule, readme_original_file_preservation, readme_duplicate_preflight [EXTRACTED 1.00]
- **Windows Portable Release Pipeline** — github_workflows_release_tag_version_check, github_workflows_release_npm_tests, github_workflows_release_portable_build, github_workflows_release_github_release [EXTRACTED 1.00]

## Communities (127 total, 39 thin omitted)

### Community 0 - "calendar_shards.rs"
Cohesion: 0.08
Nodes (103): append(), base(), benchmark_index_delta_saves(), benchmark_legacy_and_shards(), board_done_window_is_72_hours_and_history_stays_queryable(), board_includes_active_events_across_years_and_upgrades_old_summaries(), build_shards(), byte_rollover_and_recent_done_keep_cross_year_access() (+95 more)

### Community 1 - "word.rs"
Cohesion: 0.06
Nodes (63): open_recent_word_location(), open_word_printer_properties(), print_word_manual_pass(), print_word_pdf(), remove_word_draft(), set_word_template_pinned(), update_recent_word_document(), decode_pdf() (+55 more)

### Community 2 - "CalendarWorkspace.tsx"
Cohesion: 0.06
Nodes (58): boardDoneVisible(), classifyDeadline(), countOverdue(), dateNumber(), deadlineClockChanged(), DeadlineWarning, Item, itemDeadline() (+50 more)

### Community 3 - "release-plan.mjs"
Cohesion: 0.07
Nodes (57): classifyChangedPaths(), compareVersions(), currentInputs(), jsonAt(), knownTags(), latestTag(), nextPatch(), option() (+49 more)

### Community 4 - "update_runner.rs"
Cohesion: 0.07
Nodes (39): apply(), clear_install(), clear_readiness_markers(), clear_recovery(), commit_transaction(), copy_tree(), file_version(), finish_commit() (+31 more)

### Community 5 - "HelpChatbot.tsx"
Cohesion: 0.08
Nodes (44): react-markdown@^10.1.0, remark-gfm@^4.0.1, react-markdown, remark-gfm, answerQuestion(), blockedQuestion(), copiesFields, indexedFaqs (+36 more)

### Community 6 - "chat.rs"
Cohesion: 0.07
Nodes (40): accepted_request(), ask(), blocked(), cancel(), cancellation_before_request_registration_is_retained_once(), CancellationRegistry, CANCELLATIONS, CancelRegistration (+32 more)

### Community 7 - "lib.rs"
Cohesion: 0.06
Nodes (46): activate_update(), calendar_rebuild_status(), cancel_calendar_rebuild(), clear_secured_cache(), clear_translation_cache(), default_destinations(), export_secured_workbook(), export_translation_workbook() (+38 more)

### Community 8 - "SecuredTransactionPage.tsx"
Cohesion: 0.09
Nodes (39): react, isRegisterSaveShortcut(), formatRegisterDate(), RegisterNotifications(), Group, Option, RegisterSuggestInput(), fee() (+31 more)

### Community 9 - "SignaturePage.tsx"
Cohesion: 0.11
Nodes (37): @tanstack/react-virtual, parseRegisterDate(), canEnterSignatureFee(), emptyRow(), headerKeys, keys, nextAutoNumber(), SearchText() (+29 more)

### Community 10 - "CopiesPage.tsx"
Cohesion: 0.11
Nodes (31): classifyChatError(), blankCopiesRow(), copiesSuggestions(), decrementCopiesCount(), isCopiesSaveShortcut, amount(), blankSheet(), CopiesApi (+23 more)

### Community 11 - "App"
Cohesion: 0.08
Nodes (26): STT và quyền sở hữu hàng, conciseLanguages, conciseTranslationLanguage(), conciseTranslationLanguagePair(), languageKey(), App(), applyTranslationSttReconciliation(), changeTranslationSttMode() (+18 more)

### Community 12 - "ui.tsx"
Cohesion: 0.07
Nodes (32): ChatKeySettings(), ChatKeyStatus, CopiesSheet, folderPathsFromDrop(), defaultHomeFavorites, sidebarHomeFeatures(), toggleHomeFeatureFavorite(), SecuredRow (+24 more)

### Community 13 - "modular_update.rs"
Cohesion: 0.08
Nodes (26): atomic_write(), BUNDLED_FRONTEND_VERSION, BUNDLED_WORDCRAFT_VERSION, CANCEL_IMPORT, CatalogSequence, ComponentSequence, core_readiness_requires_the_active_transaction_identity(), CORE_VERSION (+18 more)

### Community 14 - "workbook.rs"
Cohesion: 0.07
Nodes (31): auto_fit_uses_full_matrix_when_first_row_is_merged(), B_EN, B_KEYS, B_VI, C_ALIASES, C_KEYS, C_VI, copies_template_uses_sample_layout_settings_and_grows_rows() (+23 more)

### Community 15 - "build-wordcraft.mjs"
Cohesion: 0.10
Nodes (33): addImportVersions(), addVersion(), built, checkPath, deployed, directoryBytes(), executableHash(), filesUnder() (+25 more)

### Community 16 - "ref_node_fs"
Cohesion: 0.08
Nodes (23): args, result, root, target, output, root, root, server (+15 more)

### Community 17 - "update.rs"
Cohesion: 0.10
Nodes (19): get_language(), mark_update_started(), language(), API, BUSY, check(), check_inner(), compares_release_versions_and_rejects_invalid_executables() (+11 more)

### Community 18 - "import"
Cohesion: 0.20
Nodes (35): d01_delete_extra_removes_the_physical_row_and_keeps_the_canonical_record(), d02_delete_base_promotes_the_first_survivor_to_the_original_slot(), d03_delete_last_record_keeps_stt_and_preserves_template_formula(), d04_d05_delete_all_duplicates_in_either_order_keeps_one_empty_slot(), d06_d07_multiple_duplicate_survivors_are_preserved_once(), d08_delete_extra_preserves_a_genuine_missing_slot(), d09_deleting_highest_keeps_the_empty_slot_and_boundary_after_reopen(), d14_multiple_stt_groups_delete_offset_safely() (+27 more)

### Community 19 - "pdf.rs"
Cohesion: 0.12
Nodes (25): preview(), absolute_dir(), backup_precedes_output_and_sources_survive(), build(), copy_phase(), copy_verified(), Destinations, FileEntry (+17 more)

### Community 20 - "save_register_inner"
Cohesion: 0.21
Nodes (28): apply_secured_rules_to_sheets(), apply_translation_excel_rules(), apply_translation_rules_to_sheets(), cell(), clear_business_cell(), has_business_value(), has_cell_content(), indexed_rows() (+20 more)

### Community 21 - "tauri.conf.json"
Cohesion: 0.07
Nodes (28): debugApplicationIdSuffix, app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl (+20 more)

### Community 22 - "storage.rs"
Cohesion: 0.11
Nodes (23): apply_completion_transition(), BOARD_DONE_MS, board_done_visible(), board_visibility_uses_exact_elapsed_72_hours(), calendar_category_counts(), CALENDAR_FILE, CALENDAR_LOCK, category_counts_include_zeroes_and_count_items_in_one_result() (+15 more)

### Community 23 - "AppHandle"
Cohesion: 0.14
Nodes (26): check_for_updates(), clear_copies_cache(), clear_signature_cache(), download_online_update(), export_copies_workbook(), get_selector_settings(), import_copies_workbook(), import_secured_workbook() (+18 more)

### Community 24 - "docx.ts"
Cohesion: 0.16
Nodes (25): attr(), blankWordDocument(), canonical(), checkDocxOutput(), checkDocxRoundTrip(), checkDocxSave(), descendants(), firstDifference() (+17 more)

### Community 25 - "package.json"
Cohesion: 0.11
Nodes (23): author, description, devDependencies, fflate@0.8.3, @tauri-apps/cli@^2.12.4, @types/node@latest, @types/react@latest, @types/react-dom@latest (+15 more)

### Community 26 - "scripts"
Cohesion: 0.08
Nodes (25): scripts, build, build:frontend-update, build:installer, build:installer:core-test, build:installer:offline, build:installer:test, build:update-runner (+17 more)

### Community 27 - "update-e2e.mjs"
Cohesion: 0.09
Nodes (18): baseEnv, data, distribution, exe, install, local, profile, root (+10 more)

### Community 28 - "Value"
Cohesion: 0.17
Nodes (22): append_copies(), append_register(), append_secured_register(), concise_translation_language(), concise_translation_language_pair(), copy_total(), custom(), date_serial() (+14 more)

### Community 29 - "signed_generation"
Cohesion: 0.19
Nodes (22): activation_readiness_and_interrupted_startup_restore_safe_generations(), ActivationJournal, active_asset(), active_asset_at(), checked_runtime_file(), Manifest, ManifestFile, mark_ready_at() (+14 more)

### Community 30 - "query_calendar_at"
Cohesion: 0.18
Nodes (20): calendar_date(), calendar_size_limit_checks_the_actual_pretty_bytes_before_replacing_file(), category_rename_and_delete_include_records_outside_the_queried_range(), date_part(), history_range_query_keeps_items_that_overlap_window(), indexed_changes_keep_order_append_new_items_and_validate_before_writing(), json_incremental_updates_preserve_unknown_fields_and_reject_stale_writes(), json_range_queries_keep_historical_overlap_and_board_hides_expired_done() (+12 more)

### Community 31 - "WordWorkspace.tsx"
Cohesion: 0.17
Nodes (17): TemplateEntry, decodeDocx(), encodeDocx(), filterTemplates(), cleanName(), DocxEditor, issue(), Pending (+9 more)

### Community 32 - "env"
Cohesion: 0.10
Nodes (20): B6H_BASE_TAG, B6H_BASE_VERSION, B6H_CORE_CHANGED, B6H_CORE_VERSION, B6H_EXPECTED_COMPONENTS, B6H_FRONTEND_CHANGED, B6H_FRONTEND_VERSION, B6H_ONLINE_DISCOVERY_SMOKE (+12 more)

### Community 33 - "updates_dir"
Cohesion: 0.21
Nodes (19): get_staged_updates(), run(), clear_staging(), download_online_update(), import_package(), imports_existing_signed_packages_into_isolated_staging(), PackageInfo, process_lock() (+11 more)

### Community 34 - "pageNumbers.ts"
Cohesion: 0.22
Nodes (17): attr(), Attribute, changePageNumbers(), insertPageNumberField(), is(), Node, pageField(), PageNumberChange (+9 more)

### Community 35 - "discover_verified_catalog"
Cohesion: 0.19
Nodes (16): approved_url(), catalog_asset_names(), classify_http_failure(), discover_verified_catalog(), DiscoveryFailure, get_response_bytes(), GitHubAsset, GitHubRelease (+8 more)

### Community 36 - "save"
Cohesion: 0.15
Nodes (15): copies_import_supports_old_address_row_and_save_keeps_other_sheets(), exceljs_workbook_preserves_unrelated_content(), lock_register_save(), lock_signature_workbook(), preserve_array_formulas(), register_save_file_lock_serializes_handles_without_sidecars(), RegisterSaveLock, replace_workbook() (+7 more)

### Community 37 - "settings"
Cohesion: 0.18
Nodes (19): chatbot_visible(), destinations(), home_favorites(), reset_destination(), save_chatbot_visible(), save_destination(), save_home_favorites(), save_language() (+11 more)

### Community 38 - "WordcraftEditor.tsx"
Cohesion: 0.22
Nodes (13): WordPayload, checkDocxOpen(), EditorAccess, Tab, FailureKind, Pending, WordcraftEditor, advanceWordcraftStage() (+5 more)

### Community 39 - "StorageManager.tsx"
Cohesion: 0.17
Nodes (12): Dirs, Feedback, StorageManager(), T, checkMessageKey, DestinationKind, Key, StorageField (+4 more)

### Community 40 - "State"
Cohesion: 0.14
Nodes (15): apply_row_locators(), existing_register_saves_format_native_dates_and_preserve_text_dates(), load_secured(), mark_secured_array_formula(), save_error_code(), save_register(), save_secured(), secured_edits_can_change_number_and_require_confirmation_for_a_duplicate() (+7 more)

### Community 41 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, @docx-editor.dev/editor-api@2.33.0, @docx-editor.dev/i18n@^2.33.0, @docx-editor.dev/react@^2.33.0, exceljs@^4.4.0, @floating-ui/react@^0.27.20, page-mascot@^0.1.0, react@latest (+8 more)

### Community 42 - "RulerControls.tsx"
Cohesion: 0.24
Nodes (14): @docx-editor.dev/core@^2.33.0, @docx-editor.dev/core, Alignment, alignments, Guide, measure(), RulerControls(), moveTabStop() (+6 more)

### Community 43 - "Frog Reaction Sticker Set"
Cohesion: 0.18
Nodes (16): apply_category_changes(), clear_secured(), clear_translations(), default_destinations(), default_destinations_value(), file(), merge_item(), read() (+8 more)

### Community 44 - "bridge.ts"
Cohesion: 0.14
Nodes (13): @tauri-apps/api@^2.12.4, @tauri-apps/api, RecentDocument, SaveWordInput, SaveWordResult, wordBridge, WordDraft, WordFont (+5 more)

### Community 45 - "native-smoke.mjs"
Cohesion: 0.15
Nodes (10): backup, call(), evaluate(), files, invoke(), output, page, pending (+2 more)

### Community 46 - "count.rs"
Cohesion: 0.18
Nodes (8): Group, report(), reports_missing_numbers_in_both_languages(), Scan, scan(), count_scan(), scan(), label()

### Community 47 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+6 more)

### Community 48 - "B6H Business Rules Document"
Cohesion: 0.15
Nodes (8): Developer release maintenance, Incremental release flow, Local checks and preserved runtime, Signing identity, B6H installation and updates, Install, Updates and recovery, B6H Business Rules Document

### Community 49 - "build.rs"
Cohesion: 0.23
Nodes (6): exceljs, ExcelJS, translationHeaders, applyRegisterExcelFormatting(), applyTranslationExcelRules(), exportTranslations()

### Community 50 - "Application Icon"
Cohesion: 0.24
Nodes (4): saveCalendarBackup(), formatFooterDate(), msUntilNextLocalDay(), nextWordZoom()

### Community 51 - "performance-benchmark.mjs"
Cohesion: 0.19
Nodes (10): call(), evaluate(), ExcelJS, invoke(), measure(), page, pending, require (+2 more)

### Community 52 - "main.rs"
Cohesion: 0.18
Nodes (9): env, expected, install, invoke(), local, page(), profile, setup (+1 more)

### Community 53 - "validate_manifest"
Cohesion: 0.23
Nodes (12): compares_component_versions_without_accepting_malformed_values(), compares_release_revisions_without_changing_component_semver(), core_satisfies(), is_newer_than_active(), next_major(), only_offers_versions_newer_than_the_active_component(), rejects_incompatible_core_and_contract_versions(), release_version_cmp() (+4 more)

### Community 54 - "printDocument.ts"
Cohesion: 0.27
Nodes (10): copiedStyles(), PageSize, PageSnapshot, printDocxPages(), PrintPageSource, printPageStyles(), releaseEditorFocus(), snapshotPage() (+2 more)

### Community 55 - "B6H HTML Entry Point"
Cohesion: 0.22
Nodes (9): appData, evaluate(), page, pending, projectRoot, send(), smokeDir, socket (+1 more)

### Community 56 - "update.rs"
Cohesion: 0.31
Nodes (10): append_history(), current_backoff(), discover_online_updates(), DiscoveryBackoff, format_retry_time(), persist_failure(), persist_rate_limit(), store_verified_catalog_cache() (+2 more)

### Community 57 - "getUint8ArrayMemory0"
Cohesion: 0.20
Nodes (9): Báo cáo nguyên nhân gốc: ký phát hành B6H v3.0.3 và v3.0.4, Bằng chứng và dòng thời gian, Các bước chính xác để tiếp tục v3.0.4, Có thể dùng lại khóa và cách phát hành cũ không?, Kết luận, Nguồn tài liệu GitHub, Phạm vi và giới hạn xác minh, Tệp thay đổi (+1 more)

### Community 58 - "Direct-Child PDF Scanning"
Cohesion: 0.24
Nodes (9): empty_pre_version_favorites_migrate_but_saved_empty_favorites_stay_empty(), ensure_home_favorites(), favorite_save_round_trips_without_touching_word_template_settings(), first_read_migrates_legacy_settings_without_dropping_other_values(), normalize_home_favorites(), remove_saved_destination(), reset_removes_only_the_selected_saved_kind(), saved_favorites_deduplicate_ids_and_reject_invalid_values() (+1 more)

### Community 59 - "Frog Reaction Sticker Set"
Cohesion: 0.20
Nodes (10): Blushing Happiness, Dizziness, Frog Reaction Sticker Set, Happy Expression, Laughter, Love Expression, Sleepiness, Sparkling Delight (+2 more)

### Community 60 - "signature-fee.d.ts"
Cohesion: 0.27
Nodes (8): amountInWords(), englishOnes, englishTens, englishTriplet(), englishUnits, vietnameseOnes, vietnameseTriplet(), vietnameseUnits

### Community 61 - "CatalogPackage"
Cohesion: 0.20
Nodes (10): discover_online_updates(), cache_note(), Catalog, CatalogPackage, Requirements, signed_catalog_rejects_modified_bytes_and_untrusted_signature(), validate_catalog(), verified_cache_sequence() (+2 more)

### Community 62 - "Application Icon"
Cohesion: 0.27
Nodes (10): chat_path(), chat_session(), chat_session_at(), chatbot_session_replaces_and_resets_only_its_unarchived_file(), malformed_chat_session_is_reported_without_deleting_it(), reset_chat_session(), reset_chat_session_at(), save_chat_session() (+2 more)

### Community 63 - "Application Icon"
Cohesion: 0.22
Nodes (8): Autocomplete “Enter information”, Báo cáo nguyên nhân và sửa lỗi Translation STT, ngôn ngữ, autocomplete, Còn vướng, Cặp ngôn ngữ, Kiểm thử và xác minh, Kết luận, Nguyên nhân và thay đổi, Tệp đã sửa/thêm

### Community 64 - "release"
Cohesion: 0.22
Nodes (9): B6H_UPDATE_TRUST_ROOTS, CARGO_TARGET_DIR, GH_TOKEN, release, env, environment, if, runs-on (+1 more)

### Community 65 - "api.ts"
Cohesion: 0.22
Nodes (5): @tauri-apps/plugin-dialog@^2.8.4, @tauri-apps/plugin-dialog, desktopApi, listenForFolderDrops(), workbookFilter

### Community 66 - "word-fidelity-smoke.mjs"
Cohesion: 0.31
Nodes (7): evaluate(), invoke(), page, pending, send(), socket, wait()

### Community 67 - "ReadPageOverview.tsx"
Cohesion: 0.47
Nodes (6): readPageColumns(), shouldShowPrintOverview(), clonePreviewPage(), copyCanvases(), Preview(), ReadPageOverview()

### Community 68 - "release.yml"
Cohesion: 0.25
Nodes (7): concurrency, cancel-in-progress, group, jobs, name, permissions, contents

### Community 69 - "Abstract Interlocking Loop Mark"
Cohesion: 0.25
Nodes (8): default, description, required, type, authorize_production_signing, on, workflow_dispatch, inputs

### Community 70 - "with"
Cohesion: 0.25
Nodes (8): with, cache, fetch-depth, key, node-version, path, restore-keys, targets

### Community 71 - "main.tsx"
Cohesion: 0.25
Nodes (4): react-dom, DropEvent, DropPosition, Props

### Community 72 - "State"
Cohesion: 0.25
Nodes (7): open_external_word_document(), open_path(), open_recent_word_document(), read_report(), run_pdf(), save_count_report(), save_word_document()

### Community 73 - "Interlocking Circular Logo"
Cohesion: 0.36
Nodes (8): calendar_data(), calendar_rebuild_status(), process_lock(), cancel_calendar_rebuild(), query_calendar_data(), save_calendar_changes(), save_calendar_data(), user_dir()

### Community 74 - "Two-Tone Circular Swirl App Icon"
Cohesion: 0.29
Nodes (7): steps, id, if, name, run, shell, uses

### Community 75 - "Application Icon"
Cohesion: 0.33
Nodes (5): [2.0.21] - 2026-11-16, [2.0.22] - 2026-11-17, Changelog, Fixed, Verified

### Community 76 - "Abstract Teal-and-Gold Interlocking Loop Logo"
Cohesion: 0.33
Nodes (5): Confirmed workbook evidence, Implementation, Remaining blocker, Translation STT parity implementation, Validation results

### Community 77 - "Logo with interlocking cyan and yellow circular forms on a dark green background"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 78 - "Teal and Yellow Loop Logo"
Cohesion: 0.33
Nodes (6): check_destination(), check_destination_path(), open_destination(), check_directory(), check_directory_reports_states_and_leaves_no_residue(), destination_path()

### Community 79 - "Square Application Logo"
Cohesion: 0.33
Nodes (6): get_signature_settings(), import_signature_workbook(), new_signature_workbook(), refresh_signature_workbook(), save_signature_workbook(), signature_settings()

### Community 80 - "Yellow and Teal Interlocking Rings Logo"
Cohesion: 0.53
Nodes (6): calendar_accepts_optional_category_colors_and_legacy_data(), calendar_accepts_unicode_and_valid_records(), calendar_rejects_duplicate_ids_and_invalid_status(), calendar_rejects_invalid_or_unknown_category_colors(), valid(), validate_calendar()

### Community 81 - "Abstract Interlocking Loop Mark"
Cohesion: 0.40
Nodes (5): GitHub Release Publication, npm Test Suite, Portable App Build, Release Tag Version Check, Windows Portable Release Workflow

### Community 82 - "Store Logo Icon"
Cohesion: 0.50
Nodes (4): get_update_history(), read_json(), update_history(), UpdateHistoryEntry

### Community 83 - "Frog Direction Sprite Sheet"
Cohesion: 0.83
Nodes (4): Frog Direction Sprite Sheet, Frog Facial Expressions, Green Frog Character, Frog Pose Variations

### Community 84 - "Square 142x142 Logo Icon"
Cohesion: 0.50
Nodes (4): Overlapping Circular Motif, Dark Green Square Background, Square 142x142 Logo Icon, Teal and Gold Palette

### Community 85 - "create_word_template"
Cohesion: 0.50
Nodes (3): create_word_template(), import_word_template(), list_word_templates()

### Community 87 - "B6H HTML Entry Point"
Cohesion: 0.67
Nodes (3): B6H HTML Entry Point, src/main.tsx Module Entry, React Root Element

### Community 89 - "Abstract Orbital Logo"
Cohesion: 0.67
Nodes (3): Interlocking Circular Motif, Abstract Orbital Logo, Teal and Yellow Palette

## Knowledge Gaps
- **46 isolated node(s):** `b6h`, `b6h-update-runner`, `defaultHomeFavorites`, `FREQUENT_THRESHOLD`, `RECENT_DAYS` (+41 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 572 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SecuredTransactionPage.tsx` to `CalendarWorkspace.tsx`, `release-plan.mjs`, `ReadPageOverview.tsx`, `HelpChatbot.tsx`, `WordcraftEditor.tsx`, `main.tsx`, `StorageManager.tsx`, `dependencies`, `CopiesPage.tsx`, `SignaturePage.tsx`, `ui.tsx`, `RulerControls.tsx`, `package.json`, `WordWorkspace.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `b6h`, `b6h-update-runner`, `defaultHomeFavorites` to the rest of the system?**
  _46 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar_shards.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.07949076230399006 - nodes in this community are weakly interconnected._
- **Why does `App()` connect `App` to `release-plan.mjs`, `HelpChatbot.tsx`, `main.tsx`, `SecuredTransactionPage.tsx`, `SignaturePage.tsx`, `CopiesPage.tsx`, `StorageManager.tsx`, `ui.tsx`, `build.rs`, `WordWorkspace.tsx`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `word.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.06126126126126126 - nodes in this community are weakly interconnected._
- **Why does `@docx-editor.dev/core` connect `RulerControls.tsx` to `pageNumbers.ts`, `B6H HTML Entry Point`, `docx.ts`, `package.json`, `WordWorkspace.tsx`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `CalendarWorkspace.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05712050078247261 - nodes in this community are weakly interconnected._