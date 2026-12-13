# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.12.0] - 2026-12-13

### Added
- **AI or manual onboarding**: New users choose how to add expenses. The AI path guides them through creating an API key for Google Gemini, Groq or OpenRouter, checks the pasted key and saves it. The step can be skipped, and the welcome flow resumes where it was if the app reloads.

### Fixed
- Adding Google Gemini or OpenRouter as a provider used models that are no longer available. They now default to `gemini-flash-lite-latest` and `openrouter/free`.

## [1.11.2] - 2026-10-08

### Added
- **Editable items in the record drawer**: The item list is now editable (name, quantity, unit, remove, add). Edits and removals are kept while you keep typing in the note, and reopening a record shows what was saved. It shares one component with the AI Smart Note review.
- **Smarter item lists**: Every comma starts a new item. Items without a quantity get 0. A quantity put after a misplaced comma (`rice ,5kg bread 1`) moves back to the previous item when its unit fits (rice is bought by weight), and is dropped otherwise. Quantities before the name (`5kg rice`) still work.
- **Learns from your edits**: Which kind of unit (weight, volume, count) each item uses is learned from your saved items, so corrections change how later notes are read.
- **Offline Smart Notes** now group priceless pieces in front of a priced one (`oil 1l, peyaj 2kg, suger .5kg 3185-2250`) into one transaction with each piece as an item.

### Fixed
- **Budgets ignored the reset date**: monthly budgets without their own start date now follow the reset date. When the reset date changes, monthly budgets that started on the old reset day follow the new one (after you stop moving the slider); budgets set to another day keep it.
- `.5kg` was read as 5 kg; it is now 0.5 kg.
- "Tracking ON" no longer wraps onto two lines in the AI Smart Note review, and item rows fit narrow phone screens.

## [1.11.1] - 2026-10-07

### Added
- **Search** on Records and Items: a round search button at the bottom-left (above the nav) expands into a search bar. Search is intent-focused and typo tolerant (exact matches rank first, then prefix, substring and typos), matches records by note, title, category, amount and type (e.g. "earned", "spent"), and items by name, raw text and unit. Bangla digits work.
- **Search time picker**: Follows the page's date range by default. Has its own range options and an "All time" switch that hides the other options; opens as a centered dialog.
- **Items list in the record drawer**: With Items mode on, the add/edit record drawer shows a live list of the items (name, quantity, unit) parsed from the note.

### Changed
- Range labels shortened: "This Week" is now "Week" and "Past Month" is now "Month" (Bangla: সপ্তাহ, মাস).
- The shared date range picker is now a reusable component (`DateRangePicker`).

### Fixed
- **Bottom nav hidden behind the browser bar** on mobile: the app root now uses dynamic viewport height (`h-dvh`) instead of `100vh`.

## [1.11.0] - 2026-10-04

### Added
- **Offline AI Smart Notes (new default)**: Smart Notes can now run entirely on the phone with no API key and no internet. A rule-based extractor reads amounts (arithmetic, k/lakh, ৳/টাকা, Bangla digits, `120/=`), dates (today/yesterday/gotokal/গতকাল/N days ago), income vs expense and items; an on-device multilingual model (multilingual-e5-small, ~130 MB one-time download) picks categories from ~3,000 built-in English/Banglish/Bangla words plus the user's own history and corrections. Scored 33/40 perfect notes on a fresh test set (vs 12/36 for the best on-device LLM).
- **Offline / Online setting**: New "AI Smart Notes" section in Settings to choose Offline (download / delete the model, progress shown) or Online (the existing API-key providers, unchanged). Existing API keys are kept for switching back.
- **Category onboarding**: After choosing language and theme, new users pick from 10 starter categories in their language (tap to remove, or add their own).
- **AI Lab** (`#/ai-lab`, developer page): Compare on-device and cloud engines on labelled notes, with device capability checks and timings.

### Changed
- **Smart Note drawer**: Works offline without queuing notes; shows a one-tap model download when needed; wording no longer assumes Gemini.
- **Category learning**: Imported AI results are no longer saved as category preferences; only explicit category edits (and manual records) are learned, so unchecked guesses don't reinforce mistakes.
- **Amount detection**: "টাকা" is now recognised as a currency word.

## [1.10.10] - 2026-09-30

### Fixed
- **Filter Backdrop Blocking UI**: The blur backdrop added in 1.10.9 was rendered inside Radix's `Portal`, whose single-child `Presence` wrapper then never unmounted the modal popover, leaving the whole UI blocked after a filter was used. The backdrop now renders in its own portal outside Radix's, so popovers close and release the page normally.

## [1.10.9] - 2026-09-30

### Changed
- **Records Header**: Removed the "AI Note" button from the Records tab header (AI Smart Note remains available via the Quick Add FAB).
- **Date Range Filter**: Current month now displays as a short month name (e.g. "Sep") in the header trigger and dropdown.
- **Settings**: The AI provider / API key section starts collapsed once a key has been configured, showing a summary of the active fallback chain; it stays expanded for first-time setup.

### Fixed
- **Filter Dropdowns**: Opening a filter or sort popover now dims and blurs the page behind it, and tapping outside closes it without accidentally selecting an item in the list underneath (new opt-in `backdrop` prop on `Popover`).

## [1.10.8] - 2026-09-29

### Added
- **Dual-Function Quick Add Floating Action Button (FAB)**:
  - Single tap vs Tap & Hold gestures:
    - Default mode (`single`): Single tap opens Single Record entry; Tap & Hold (500ms press with haptic feedback vibration) opens AI Smart Note drawer.
    - Flipped mode (`ai`): Single tap opens AI Smart Note drawer; Tap & Hold opens Single Record entry.
  - Dynamic visual icon: Displays `Plus` icon in single mode and flips to AI star `Sparkles` icon in AI mode.
  - Full drag safety: Retains touch repositioning and spring physics while preventing accidental triggers during movement.
- **Quick Add Behavior Setting**:
  - Dedicated configuration card in Settings with switch toggle and localized descriptions in English and Bengali.
  - State persisted via `useSettingsStore` (`quickAddMode: 'single' | 'ai'`).

### Changed
- **Home / Dashboard UI Simplification**:
  - Removed duplicate "AI Smart Note" and "Add Record" quick action buttons from Dashboard to streamline navigation towards the enhanced Quick Add FAB.

### Fixed
- **AI Batch Parser Count Display**: Resolved template literal interpolation bug by passing `total: parsedList.length` into `t('selectedCount')`. The footer text now accurately renders `X of Y selected` (and localized Bengali equivalent) instead of unpopulated raw tokens.
- **Provider-Agnostic Parsing Label**: Updated status indicator and button text from "Parsing with Gemini AI..." to "Parsing with AI..." across English and Bengali locales to align with the multi-provider LLM architecture.

### Changed
- **Short Date Trigger Format**: Updated default trigger display of `DatePicker` to concise format (`d-MMM-yy`, e.g. `9-Sep-26`) with a customizable `displayFormat` prop.

### Added
- **Detailed Sub-Item Editor in AI Batch Parser**:
  - Direct on/off item tracking toggle (`Tracking ON` / `Tracking OFF`) per transaction entry.
  - Interactive inline editing for each extracted sub-item's name, quantity, and unit.
  - Quick action buttons to remove existing items or add new tracked sub-items manually.

## [1.10.6] - 2026-09-28

### Added
- **Provider-Agnostic Multi-LLM Support**:
  - Full support for Groq, Google Gemini, OpenRouter, and custom OpenAI-compatible endpoints (Ollama, LM Studio, etc.).
  - Configurable sequential fallback chain: if primary provider encounters rate limits (429), quota exhaustion, or service outages, the system automatically falls back to secondary and tertiary providers seamlessly.
- **Dynamic Model Auto-Discovery**:
  - Automatically queries available active models from the provider as soon as an API key is pasted.
  - Interactive model pill selector with special indicators for recommended fast models (e.g. `openai/gpt-oss-20b` and `openai/gpt-oss-120b` on Groq).
  - Automatically filters 100% free models on OpenRouter based on token pricing metadata.
- **AI Provider Management UI**:
  - Dedicated provider management card in Settings with priority ordering (Move Up / Move Down buttons), connection testing, and custom endpoint URL configuration.
- **Automated Fallback Testing**:
  - Added multi-provider test coverage in Vitest verifying automatic failover from 429 quota exhaustion to secondary providers.

## [1.10.5] - 2026-09-17

### Fixed
- **Prevent Deleted Categories Resurrected by AI Parse**:
  - Track user-deleted categories in `useSettingsStore` (`deletedCategories: string[]`) persisted across sessions.
  - Automatically clean up or migrate learned item-to-category associations in `categoryPreferences` when categories are deleted or renamed.
  - Guard `learnCategoryPreference` to never learn or store preferences for deleted categories.
  - Case-insensitively migrate `db.expenses`, `db.budgets`, and `db.recurringPayments` during category deletion or rename, preventing orphaned records.
  - Fixed default category retrieval in `deleteCategory` for boolean `isDefault: true`.
- **AI Prompt Hardening & Post-Processing Sanitization**:
  - Filter `categoryPreferences` and `historyExamples` so deleted or non-existent categories are stripped out before constructing the Gemini prompt.
  - Added a strict `DELETED CATEGORIES (STRICT FORBIDDEN LIST)` section to the Gemini system prompt instructing the AI to never assign transactions to deleted categories.
  - Post-process and sanitize any extracted transactions matching deleted categories to `'Unlisted'`.
- **Protected Batch Imports**:
  - Guarded `importParsedTransactions` in `smartNoteQueueProcessor` and `SmartBatchParserDrawer` against auto-creating any category marked as deleted, cleanly remapping them to `'Unlisted'`.
- **Automated Test Coverage**:
  - Added test suites for category deletion, case-insensitive migrations, recurring payments, settings preference cleanup, prompt filtering, and import safeguards (104 passing tests across 20 test files).


### Fixed
- **Volume Unit Parsing (`ltr`, `litter`, `liter`)**: Resolved issue where volume unit notations like `ltr`, `ltrs`, `lt`, `litter`, `litters`, `liter`, `litre`, and `লিটার` were not recognized in `itemParser` and were instead appended to the product name with default `pcs` units. Now accurately normalizes to canonical `'L'` (volume).
- **Gemini AI Unit Canonicalization**: Ensured all items extracted by Google Gemini API are canonicalized through `normalizeUnitAndQty` so units like `ltr`, `liter`, or `litter` map to standard `'L'`.
- **Single-Quantity Item Fallback Extraction**: Fixed fallback item parser in `geminiParser` so that physical items with single quantities and standard units (e.g. `oil 1 ltr 190`, `rice 1kg 65`) are properly detected and tracked when Gemini returns empty items.
- **Unit-Suffixed Number Protection**: Updated `isUnitSuffix` in `cleanTransactionNoteAndAmount` to prevent trailing unit patterns (e.g. `2ltr`, `2bottles`, `2strips`) from being mistakenly stripped as transaction price amounts.

### Added
- **Comprehensive Extended Units Catalog**: Expanded `KNOWN_UNITS` with extensive everyday, packaging, medicine, and regional units:
  - Containers & Packaging: `bottle` (`বোতল`), `can` (`ক্যান`), `tin`, `bag` (`ব্যাগ`), `sack` (`বস্তা`), `box` (`বক্স`), `carton`, `jar`, `tube`, `roll`, `bundle` (`আঁটি`).
  - Medicine: `strip` (`পাতা`), `tab`/`tablet`, `pill`, `cap`/`capsule`, `sachet`.
  - Regional Counts & Multipliers: `hali` / `হালি` (4 pcs), `pair` / `জোড়া` / `জোড়া` (2 pcs), `powa` / `পোয়া` / `পোয়া` (0.25 kg), `mon` / `মন` (40 kg).
  - Length & Fabric: `meter`, `cm`, `mm`, `km`, `ft`, `inch`, `yard`, `gaj` / `গজ` (fabric), `hat` / `হাত`.
  - Bengali Numerals: Automated conversion from Bengali digits (`০-৯`) to ASCII digits (`0-9`).
- **Automated Test Expansion**: Added automated test suites covering all extended units and AI unit canonicalization (95 total passing tests across 20 test files).

## [1.10.3] - 2026-09-04

### Added
- **Offline Support for AI Smart Notes**: When disconnected or offline, notes submitted to the AI Smart Note parser are saved locally and automatically retried in the background as soon as network connectivity is restored.
- **Connection Error Discrimination**: Accurately distinguishes between true connection failures (`navigator.onLine === false`, `Failed to fetch`, network timeouts, DNS errors) and API limits/errors (`HTTP 429 Quota Exceeded`, `HTTP 400 Invalid Key`, `HTTP 403 Forbidden`). Only connection failures trigger the offline queue, while quota and auth errors display immediate actionable feedback.
- **Persistent Offline Queue Store**: Created `useSmartNoteQueueStore` with local persistence to track queued notes through `pending`, `processing`, `ready`, and `failed` lifecycle states, complete with retry counts and duplicate prevention.
- **Background Queue Processor & Global Hook**: Added `smartNoteQueueProcessor` service and `useSmartNoteQueueProcessor` global hook in `App.tsx` that listens to `online` events, tab visibility changes, and periodic heartbeats to process queued notes seamlessly without blocking the user.
- **Atomic Batch Importer**: Added `importParsedTransactions` for atomic Dexie DB insertion, category auto-creation, item auto-tracking, and daily summary recalculation.
- **Interactive Offline Queue UI**: Added offline notice banner and an "Offline Notes Queue" card section in `SmartBatchParserDrawer` with 1-click "Review & Edit", "Quick Import", "Retry Now", and delete actions.
- **Dashboard Indicator Badges**: Added dynamic status badges to the `AI Smart Note` quick action card on the Dashboard to indicate ready or pending offline notes.
- **Bilingual Localization**: Added full English and Bangla translations for all offline notifications, queue states, and action buttons.
- **Automated Test Suite Expansion**: Added unit and integration test suites for the offline queue store and queue processor (89 total automated tests passing across 20 test suites).

### Added
- **AI Category Personalization & Memory**: Dynamically learns category preferences whenever a user edits AI batch extraction results or saves transactions, storing normalized item-to-category associations in `settingsStore` to prioritize user-preferred categories and semantically related items in future parses.
- **AI Smart Note Arithmetic & Formula Evaluation**: Automatically calculates inline arithmetic expressions in transaction notes (e.g., `transport 10+20+10` → total amount 40 tk) and cleans the note to remove the arithmetic text.
- **Standalone Price Stripping & Note Normalization**: Automatically strips redundant price numbers and currency keywords from transaction notes and titles (e.g., `chicken 100` → note `chicken`, price 100) while carefully preserving item quantity multipliers (e.g., `egg x24 120` → note `egg x24`, price 120).
- **Test-Driven Development (TDD) Architecture**: Established an automated test infrastructure using Vitest and `fake-indexeddb` for in-memory Dexie database emulation, verifying 100% of business logic across 18 test suites with 75 automated tests.
- **Test Infrastructure & Factories**: Added `src/test/setup.ts` for automated database isolation and `src/test/factories.ts` with mock entity generators (`createMockExpense`, `createMockGoal`, `createMockLoan`, `createMockBudget`, etc.).
- **Pure Financial Analytics Engine**: Extracted analytical calculations from `Reports.tsx` into a pure, testable domain function `calculateReportAnalytics()` in `src/utils/analytics.ts` with full test coverage in `src/utils/analytics.test.ts`.
- **Database & Daily Summary Verification**: Added `src/db/schema.test.ts` verifying top-level aggregations, child record exclusion, and automatic zero-balance cleanup.
- **Domain Store Test Suites**: Added unit and integration test suites for all Zustand stores (`expenseStore.test.ts`, `goalStore.test.ts`, `loanStore.test.ts`, `categoryStore.test.ts`, `budgetStore.test.ts`, `recurringPaymentStore.test.ts`, `itemStore.test.ts`, `settingsStore.test.ts`).
- **Data Management & Backup Tests**: Added `src/lib/data-management.test.ts` verifying full roundtrip export/import, Dexie table hydration, daily summary recalculations, and corrupted JSON rejection.
- **Notification & Alert Logic Tests**: Added `src/utils/notificationLogic.test.ts` verifying budget threshold alerts, overspend alerts, due payment detection, and period deduping.
- **Developer Playbook & Workflow Guide**: Created `TESTING.md` documenting the TDD methodology and updated `AGENTS.md` to mandate automated tests for all business logic.
- **NPM Test Scripts**: Added `pnpm test` and `pnpm test:watch` to `package.json`.
- **AI Smart Note Parser (Google Gemini NLP)**: Added natural language processing for messy, unstructured transaction notes, receipts, conversational text, and multi-record batches. Extracts clean titles, amounts, income/expense classifications, dates, and auto-tracked item lists directly via Google Gemini API.
- **Intelligent Category Mapping**: Automatically maps parsed transactions to the user's active categories or generates standard categories, avoiding unlisted dumps.
- **Smart Batch Parser Drawer**: Interactive glassmorphic review sheet with editable cards, category pickers, type toggles, manual record addition, sample presets, and bulk import.
- **Gemini Assistant Settings**: Added Google Gemini API configuration in Settings with real-time connection tester, free key onboarding link, and model alias selection (`gemini-flash-lite-latest`, `gemini-flash-latest`).
- **Dashboard & Expenses Quick Actions**: Added `✨ AI Smart Note` quick action card on the Dashboard and `✨ AI Note` button in the Expenses header.
- **UI Components**: Added standard `@/components/ui/textarea` component with Tailwind styling.
- **Localization**: Added full English and Bangla i18n translations for the AI layer.
- **Monthly Balance Reset**: Replaced the lifetime total balance calculation on the Dashboard with a cycle-based net balance (income minus expenses).
- **Billing Cycle Reset Date Selector**: Added a slider in the Settings page to configure the cycle reset date (1 to 31, default 1).
- **Billing Cycle Date Ranges**: Implemented utility functions to calculate billing cycle start and end dates based on the reset date, updating the date filter store reactively so reports align with the cycle.

### Changed
- **AI Parser Drawer Flow**: Streamlined the AI batch parser drawer to enforce setting an API key before presenting the parser interface, removing redundant API key inputs directly from the drawer to consolidate key management into Settings.
- **AI Prompt Settings**: Refined Gemini system prompt rules to accurately split transaction items with individual prices into separate records, while correctly grouping multiple items under a single total price.

## [1.9.5] - 2026-06-15

### Added
- **Date Picker Transitions & Animations**: Wrapped view transitions (Swipe, Scroll List, and Calendar) in Framer Motion `<AnimatePresence>` for smooth entry/exit animations. Added horizontal spring slide transitions to the date card that dynamically slide left/right matching the navigation direction of date changes (next/prev).

### Fixed
- **Calendar Navigation Overlap**: Fixed month navigation buttons (`<` and `>`) in the `<Calendar>` component by setting the container to `w-fit mx-auto` to prevent it from stretching to the full width of the screen, which was causing the buttons to align with the outer sheet corners and overlap with the header/close buttons.



## [1.9.4] - 2026-06-14

### Added
- **Expense Date Segmentation**: Chronological lists on the Expenses page are now segmented by date with styled divider headers displaying localized dates alongside daily income and expense totals.
- **Pre-Calculated Daily Summaries**: Added a dedicated `dailySummaries` Dexie DB table to pre-calculate and cache daily transaction aggregates, dynamically updated during record edits, additions, deletions, ungrouping, and backup imports.
- **Recurring Payment Drawers**: Separated confirm/postpone actions from the recurring payment editing form into dedicated, stacked bottom sheets.
- **Test Save File**: Created a pre-populated realistic data backup file `fake-data-backup.json` containing mock records for categories, expenses, items, budgets, goals, loans, and recurring payments.

### Fixed
- **Loan Backup Support**: Added missing `loans` table serialization and restoration to the data backup export and import logic (`data-management.ts`) so that loan data is not lost on backup/restore.

## [1.9.3] - 2026-05-31

### Added
- **Archived Items Drawers**: Added `ArchivedLoansDrawer` and `ArchivedGoalsDrawer` to manage and restore archived loans and goals.
- **Archive Settings Section**: Added a new "Archived Items" management section to the Settings page.
- **Dev Server QR Code**: Added `vite-plugin-qrcode` and exposed the host to the local network to generate a scan-to-open QR code in the terminal for remote device testing.
- **Unique Screen IDs in Dev**: Added dev-only visual IDs (`p:`, `d:`, `m:`) next to page headers, drawers, and modal titles with click-to-copy capability.

### Changed
- **Active Lists Filtering**: Filtered out archived loans and goals from the Dashboard, main lists, and ComboBox selectors.
- **Vite Configuration**: Updated `vite.config.ts` to bind to `127.0.0.1` and use a dynamic port (`0`) to avoid port conflicts during development.
- **Service Worker Updates**: Updated Workbox service worker caching configurations.

### Fixed
- **Recurring Payments Action Buttons**: Resolved recurring payment sheet styling and delete/save button alignment issues.

## [1.9.2] - 2026-05-07

### Added
- **Dynamic Build-Time Versioning**: Implemented dynamic build-time version detection prioritizing GitHub tags or `package.json` version.

### Fixed
- **Version Display Bug**: Fixed version string output discrepancy in the UI.

## [1.9.1] - 2026-05-07

### Added
- **New Timeframe Presets**: Added "Today" and "Past Month" presets to the `DateRangeFilter` for quicker selection.
- **Bangla Translations**: Added complete translations for time range presets and dropdown headers in Bangla.
- **Filter Section Headers**: Implemented "TIME RANGE" and "CATEGORIES" headers across all filter dropdowns for better visual hierarchy.

### Changed
- **Unified Filter Typography**: Standardized all filter dropdowns (Time Range, Category, and Sort) to use a unified design pattern: `h-8` trigger buttons, `h-9` items, and natural-case labels.
- **Script Reorganization**: Moved temporary auditing and translation helper scripts from the root directory to `tests/audit-scripts/` for better project structure.

### Fixed
- **Loan Calculation Doubling**: Resolved issue where initial loan amounts were being double-counted by de-duplicating base amounts matching linked transactional records.
- **Transactional Integrity**: Unified the "Loan as a Holder" aggregation logic across `LoanCard`, `LoanRecordsList`, `LoansListDrawer`, and the `Dashboard`.
- **Transactional Type Reset**: Resolved a race condition in `ExpenseForm` that caused the transaction type (e.g., 'Borrowed' vs 'Paid Back') to reset to default values during save operations when adding records from the Loan details drawer.
- **Build Stability**: Resolved TypeScript build failures (TS2339, TS2322) in `LoanForm.tsx` by adding missing `Expense` type imports and explicit type annotations for linked records.
- **Form State Persistence**: Implemented `dirtyFields` guards in `ExpenseForm` to preserve user selections during database updates and re-renders.

## [1.9.0] - 2026-04-05

### Changed
- **Improved Suggestion Filtering**: Refactored `SuggestionInput` to use a 4-tier matching strategy, prioritizing exact matches and contiguous string matches (Starts-With/Contains) over non-contiguous fuzzy matches for better UX.
- **Design Guidelines**: Formally documented the "Dropdowns & Popovers" standard in `design.md` to maintain UI consistency.
- **Layout & Style**: Adjusted styles on several dashboards.

### Fixed
- **FAB Overlap Bug**: Adjusted Floating Action Button z-index to stay below drawers.

## [1.8.0] - 2026-03-30

### Changed
- **Default Note Mode**: Refined and updated default note settings and layout.
- **Loan List Header**: Restyled the loan list header layout.

### Fixed
- **Recurring Payment Updating**: Fixed a date calculation bug causing next-due dates to fail to update.

## [1.7.0] - 2026-03-17

### Changed
- **Loan Creation Flow**: Optimized step-by-step navigation and settings during loan creation.

### Fixed
- **Budget and Goal Navigation**: Resolved navigation bugs in the Budget and Goal manager navigation headers.

## [1.6.0] - 2026-03-17

### Added
- **Basic Dedicated Loan System**: Integrated a dedicated loan management system to replace simple linking.
- **Record Details Drawer**: Expanded contextual metadata in the records details sheet.
- **Frosted Glass Styling**: Added premium frosted glass styling to all drawers and sheets.

### Changed
- **Aesthetics & Colors**: Harmonized colors on reports, updated font weights, and adjusted light mode contrasts.
- **Compact NumberPad**: Scaled down the custom NumberPad, and ensured it doesn't obscure active inputs.
- **Category Defaults**: Standardized category defaults and sorting order.

### Fixed
- **Goal Editing**: Fixed editing failures within the Goal form.
- **Suggestion Lists**: Filtered out completed loans from input autocomplete suggestions.
- **Dashboard Widgets**: Fixed loan progress visual indicators on the dashboard card.
- **Date Picker Style**: Fixed calendar alignment issues on smaller screens.
- **Translation completeness**: Cleaned up missing English/Bangla translations.

## [1.5.0] - 2026-03-15

### Added
- **Inventory Category Filtering**: Allowed filtering inventory items by category.

## [1.4.1] - 2026-03-14

### Fixed
- **Language Numbers formatting**: Fixed an issue where changing application language altered the number formatting representation.

## [1.4.0] - 2026-03-14

### Added
- **Welcome Modal**: Added a first-run welcome and introduction screen for users.

### Changed
- **Suggestion Strip Position**: Repositioned the suggestions bar below the amount input fields.

### Fixed
- **Data Import Experience**: Replaced native dialog prompts during data imports with styled app-level dialogs.
- **Keyboard Jumps**: Resolved focus jumps between notes and items inside form transitions.
- **Placeholder Translations**: Realigned language placeholders to dynamically update on selection.
- **Compacted Edit Balance**: Redesigned balance edit actions into a compact drawer.

## [1.3.0] - 2026-03-13

### Added
- **Standardized Comma Formatting**: Implemented locale-aware comma grouping for balances and expenses.

### Changed
- **CI/CD Triggers**: Configured GitHub actions deploy hooks to trigger exclusively on version tags instead of branch commits.

### Fixed
- **Missing Translations**: Resolved several translation keys.

## [1.2.0] - 2026-03-13

### Added
- **Data Backup & Restore**: Full support for exporting and importing app data via JSON files in Settings.
- **Inventory Drawer**: Inventory item details now open in a bottom drawer (Sheet) for a consistent mobile experience.

### Changed
- **UI Refinement**: Enhanced visual consistency across management screens.
- **Text Wrapping**: Improved text wrapping and truncation in various UI components.

## [1.1.0] - 2026-03-13

### Added
- **Edit Main Balance**: Dedicated drawer for manual balance adjustments with optional record creation.
- **Goal Management**: Integrated savings goals tracking into the Settings management section.
- **Budget Records**: New detailed view to track specific expenses contributing to a budget.
- **Full Bangla Support**: Comprehensive localization for the Expense Form and core UI components.
- **Enhanced Navigation**: Full support for mobile "Back" gestures and "Escape" key across all drawers and dialogs.

### Changed
- **Premium Aesthetics**: Replaced dashboard card backgrounds with sophisticated, vibrant gradients.
- **Unified Logic**: Refactored `SuggestionInput` into a generic, high-performance reusable component.
- **Flexible UI**: Improved suggestion dropdowns to occupy full container width for better readability.

### Fixed
- **Mobile Experience**: Resolved suggestion popover "jumping" and positioning issues on smaller screens.
- **System Stability**: Fixed notification delivery issues and improved overall background service reliability.

## [1.0.0] - 2026-03-12

### Added
- Custom premium **NumberPad** with built-in calculator functionality (+, -, *, /) for all amount inputs.
- Inventory sorting options (Alphabetical and Total Count).
- "Danger Zone" section in Settings for complete app data reset with custom AlertDialog confirmation.
- Version number display in Settings footer.
- Automated `/git-commit` workflow for streamlined version control.

### Changed
- Refined header layout: Date filter is now positioned to the rightmost for consistency.
- More concise date filter labels (e.g., "March", "Mar W2") and shortened dropdown options.
- Default category renamed to "Unlisted" and logic updated to Allow renaming while maintaining default status.
- UI improvements: Wide suggestion bar for better accessibility; auto-select text on focus for Category/Goal; removed redundant category headings on Settings page.

### Fixed
- Fixed category duplication bug: Implemented Version 8 database migration with unique constraint on category names.
- Robust initialization: Added race condition protection and fail-safe loading for default categories.
- Fixed React global reference and unused variable warnings in CategoryManager.

## [0.1.0] - 2026-03-03

### Added
- Animated mesh gradient background with noise texture for a premium look.
- Dark mode support with persistent theme toggle in Settings.
- Dedicated drawer for sub-records (nested expenses).
- Recurring payment management with automated next-due tracking.
- Savings goals with progress visualization.
- Smart item tracking: auto-parse quantities from expense notes (e.g., "Rice 2kg").
- GitHub Actions workflow for automated PWA deployment to GitHub Pages.

### Changed
- Improved mobile input experience: disabled auto-correct/capitalization for note and item fields to prevent unwanted spaces after decimals.
- Refined UI density and padding for a more compact and balanced experience.
- Reversed expense list order to show newest items at the top.
- Renamed "Add Expense" to "Add Record" for better context across different types.
- Standardized record titles: empty notes now default to "Expense" or "Income".

### Fixed
- Fixed save-on-defocus issue in amount fields.
- Fixed recurring payment confirmation logic to properly transition dates.
- Improved "Back" gesture handling using the Close Watcher API for modals and drawers.
