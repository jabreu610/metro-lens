# OpenCode Guide for metro-lens

This document highlights essential, non-obvious operational procedures and architectural conventions for working in the `metro-lens` repository.

## 🛠️ Core Commands & Environment

*   **Runtime:** Always use `bun` instead of `node` or `npm` for project commands.
*   **Install:** Use `bun install` to manage dependencies.
*   **Development Server:** The primary entry point is `index.ts`. Run the active development server with `bun --hot ./index.ts`.
*   **Testing:** Use `bun test` to run all test suites within the repository.

## 💡 Architecture and Conventions

*   **Backend/Server:** The primary mechanism for serving the application is `Bun.serve()`.
*   **File System/IO:** Prefer using `Bun.file` for file system operations over standard Node.js `fs` modules.
*   **Database:** Use `Bun.sql` for Postgres interactions.
*   **Frontend:** HTML files support direct importation, allowing for seamless bundling of `.tsx`, `.jsx`, and `.js` modules, and CSS via `<link>` tags.
*   **Build Process:** The project's module entry point is defined by `package.json` as `index.ts`.

## 🔁 Workflow Gotchas

*   **Prerequisites:** Remember that `Bun` automatically loads `.env` files, eliminating the need for `dotenv` setup.
*   **Testing/Scripting:** Do not use standard `npm run` scripts for general tasks; use `bun run <script>` instead.