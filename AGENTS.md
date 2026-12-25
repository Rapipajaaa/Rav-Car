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

### Mandatory End-of-Task Report Format
At the end of every completed task or phase, ALWAYS append this exact report:

#### Laporan Pekerjaan — [Nama Fase]
**Status Build & Test:**
- `cargo clippy --all-targets`: [Lulus / Gagal]
- `cargo test`: [Lulus (X passed) / Gagal]
- `npm run types:check` & `npm run check`: [Lulus / Gagal / N/A]
- `npm run build`: [Lulus / Gagal / N/A]

**Daftar File yang Dikerjakan:**
- **[BARU]** `path/file` — (fungsi singkat 1 baris)
- **[UBAH]** `path/file` — (ringkasan perubahan 1 baris)
- **[HAPUS]** `path/file` — (alasan)

**Langkah Verifikasi Manual:**
1. [Cara singkat mengecek hasil fase ini di browser / database]
2. [...]

**Status:** Menunggu konfirmasi Anda sebelum lanjut ke fase berikutnya.