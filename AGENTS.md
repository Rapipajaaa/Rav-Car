# Laravel for Rust Application

This is a full-stack Laravel for Rust application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models and factories.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — Database migrations.
- `resources/js/pages/` — Inertia React page components.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Commands

- Run tests: `cargo test` (filter by name, e.g. `cargo test posts`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`), or `cargo run -- <command>` if the `laravel` CLI is not installed
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## Conventions

- Check the installed framework docs first. Never guess Laravel for Rust APIs from Laravel PHP or other Rust frameworks—use the `writing-laravel-rust-apps` skill to locate and read the exact Markdown docs for the installed `laravel-rust` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `ai-sdk` — AI agents, tools, structured output, streaming chat, conversations, embeddings, media generation, classification, and AI fakes.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.

---

## Project-Specific Rules: RAV Car Rental

### Source of Truth & Scope Guardrails
- Always read `docs/PRD_RAV_Car_Rental.md` before designing or writing code for any phase.
- Strictly respect v1.1 scope boundaries:
  - **In-scope:** Full email/password auth (no public registration), 2 roles (`admin` view-only vs `super_admin` full access), Supabase PostgreSQL + Private Storage buckets, 24h proportional Timeline, Cari Kosong, Hari Ini (Kanban), Armada, Penyewa + Identity Access Audit Log, Pengaturan, Booking/Maintenance conflict prevention, and Serah/Terima flow.
  - **Out-of-scope (DO NOT build):** Automatic pricing/invoicing, payment gateway, WhatsApp cancellation fee clauses, `Doc` / `No Doc` badges on vehicles, or any prototype simulation controls (`Uji 3 Skenario`, `Ganti Role`, `Reset Data Demo`).
- Red asterisk (`*`) on license plates MUST map to boolean `vehicles.has_mitag` (MiTag iPhone tracker).
- Post-handover lock: once a booking is `ongoing` (after `Serah`) or `completed`, it MUST NOT be cancellable or deletable (enforce in policy/validation and UI).
- `Terima` (return) form MUST ONLY contain condition notes and multi-photo upload (no KM, fuel, or payment checkbox).
- Store all timestamps in UTC (`TIMESTAMPTZ`) and render/filter dates and `00:00` day boundaries in `Asia/Jakarta` (WIB).

### Laravel for Rust Alignment
- Follow the built-in conventions above: keep each model's factory and `#[policy]` in the same file under `src/models/`, use `Valid<T>` / `Query<T>` for input validation, and avoid unnecessary repository/service wrapper layers.
- For non-CRUD operations (such as `Serah`, `Terima`, `Cancel`, `Barcode Pertalite`, and signed identity photo URLs), create focused sub-resource handler modules under `src/http/handlers/` instead of adding custom verbs to standard resource handlers.
- Always load the matching `.agents/skills/` skill for the current phase (e.g., `database-and-models`, `auth-and-authorization`, `validation-and-input`, `inertia-frontend`, `testing-laravel-rust-apps`).

### Strict Phase Gate Workflow
1. Execute ONLY the phase explicitly requested in the current prompt. Never start the next phase until the user confirms ("Lanjut Fase X").
2. Before editing any files, state a concise plan (max 5 bullets) listing which files will be created or modified.
3. Before finishing each phase, run the relevant verification commands from the `Commands` section (`cargo clippy --all-targets`, `cargo test`, `npm run types:check`, `npm run check`, and `npm run build` when frontend changes) and fix any errors.
4. Write real `#[laravel::test]` HTTP feature tests for backend rules introduced in that phase (especially RBAC 403 checks, conflict validation, post-Serah lock, and identity audit logging).

### UI Design System & Layout Direction (Warm Editorial Admin — `docs/ui-reference.jpg`)
- Reference screenshot: `docs/ui-reference.jpg`.
- **Skill Coordination (`unslop`):** Use `unslop` to craft refined spacing, crisp borders, and calm micro-interactions strictly within this **warm minimalist editorial aesthetic** (warm alabaster canvas, forest-green accents, serif headings, subtle tactile pills). Do NOT add dark-mode gimmicks, neon glows, heavy shadows, or cold generic slate/blue SaaS defaults.
- **Color Palette & Surfaces:**
  - **Canvas & Seamless Sidebar Background:** Warm cream / alabaster (`#FBFBF8` / `#F8F7F4`).
  - **Elevated Cards & Tables:** Pure crisp white (`#FFFFFF`) with thin warm-stone border (`border-[#E8E6DF]`), generous rounding (`rounded-2xl`), and ultra-subtle elevation (`shadow-[0_1px_2px_rgba(24,24,20,0.04)]`).
  - **Primary Accent (Forest / Sage Green):** Deep forest green (`#2F5E48`, hover `#254C3A`) for primary pill CTA buttons (`rounded-full text-white`), and soft sage tint (`#EBF1EC` with `#224736` text/icon) for active sidebar items.
  - **Muted Surfaces & Inputs:** Soft warm sand (`#F2F1EB`) for search inputs, `⌘+K` shortcut keycaps, and neutral count pills.
  - **Semantic Status Colors (PRD Compliant, Soft Pastel Pill Style):**
    - `Sewa Reguler`: Soft blue pill (`bg-sky-50 text-sky-800`) + solid blue bar on Timeline.
    - `RTR`: Soft green pill (`bg-emerald-50 text-emerald-800`) + solid green bar on Timeline.
    - `Servis / Catatan Merah / Bentrok / MiTag *`: Soft rose/red pill (`bg-rose-50 text-rose-800`) + red accent.
    - `Dibooking / Menunggu`: Soft amber pill (`bg-amber-50 text-amber-800`).
    - `Lewat / Dibatalkan`: Muted warm stone (`bg-stone-100 text-stone-600`).
- **Typography:**
  - **Brand Name & Page Headings (`h1`):** Classic high-contrast **Serif** font (e.g., `Newsreader`, `Instrument Serif`, or `Lora` fallback `Georgia, serif`) in deep charcoal (`#1C1B18`).
  - **UI Body, Tables, & KPI Numbers:** Clean geometric **Sans-serif** (`Inter` / `Plus Jakarta Sans`) with `tabular-nums` on all KPI figures, license plates, dates, hours, and counts.
- **Application Shell (`AppLayout` — Full-Height Sidebar, NO Global Topbar):**
  - **Left Sidebar (`w-64`, collapsible on mobile/desktop):**
    - Top: Brand title `RAV Car Rental` in bold Serif.
    - Quick Search bar (`Cari...` with `⌘+K` badge) in `#F2F1EB` above a subtle horizontal divider (triggers global quick-jump/filter).
    - Navigation groups with thin outline icons and soft circular/pill counter badges on the right:
      - Top-level: `Dasbor`
      - Group `Operasional` (collapsible): `Timeline`, `Cari Kosong`, `Hari Ini` (badge = jumlah `Wajib Kembali` hari ini)
      - Group `Armada` (collapsible): `Daftar Armada` (badge = total unit aktif)
      - **Super Admin ONLY groups (hidden for `admin`):**
        - Group `Penyewa` (collapsible): `Penyewa & RTR` (badge = total penyewa)
        - Group `Sistem` (collapsible): `Pengaturan`
    - Pinned Bottom Footer: Dark circular user initials avatar + User Name & Role label + chevron menu (`Keluar`).
  - **Page Header (Inside Main Content, No Separate Topbar):**
    - Subtle breadcrumb on top (`Operasional > Timeline`, `Armada > Daftar Armada`), large **Serif** page title on the left, and a forest-green pill CTA button on the right (e.g., `+ Tambah Jadwal`, `+ Tambah Mobil` — hidden for `admin`).
- **Core Component Patterns:**
  - **KPI Stat Cards:** White `rounded-2xl` cards with muted label, bold large sans-serif `tabular-nums` value, and a subtle decorative low-contrast bottom sparkline/wave SVG (matching `docs/ui-reference.jpg`).
  - **Floating Pill Filter Bar:** Centered white `rounded-full` bar (`border border-[#E8E6DF] shadow-xs p-1`) for tab filters with pastel-tinted numeric count badges (ideal for `Semua / Reguler / RTR` on Penyewa, branch filters on Armada, and status filters).
  - **Data Table Container:** White `rounded-2xl` card with an integrated toolbar (`Group by` dropdown on the left; inline search input + filter icon on the right), spacious rows, pastel status pills with tiny leading icons, and clean row actions.

### Mandatory Progress Tracking (`TIMELINE.md`)
- Maintain `TIMELINE.md` in the project root as the single log of completed phases, verification results, and touched files.
- At the end of every completed task or phase:
  1. Update the status table at the top of `TIMELINE.md` (do NOT erase previous phase logs—append/update only the current phase entry).
  2. Record under the current phase section: date, build/test results (`cargo clippy --all-targets`, `cargo test -- --test-threads=1`, `npm run types:check`, `npm run check`, `npm run build`), short summary of changes, and the list of `[BARU]` / `[UBAH]` / `[HAPUS]` files.
  3. Record any notable architectural decisions, migrations, or follow-up caveats (e.g., pending manual checks).
- **Short Chat Reply Rule:** Do NOT repeat the full list of modified files in the chat response. End every completed task strictly with:

#### Ringkasan — [Nama Fase]
- **Status:** [Lulus / Ada Catatan] (rincian file & hasil test lengkap telah dicatat di `TIMELINE.md`)
- **Cek Cepat di Browser/DB:** [1–3 langkah singkat verifikasi manual]
- **Berikutnya:** Menunggu konfirmasi untuk lanjut ke fase berikutnya.