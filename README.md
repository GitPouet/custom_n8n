# n8n UX Enhancer

Enhanced workflow explorer for n8n self-hosted: grid previews, batch management, nested folders, inline version history, and lightweight collaboration helpers — all delivered as a single micro-frontend bundle that can be dropped into any n8n release.

## Key Capabilities
- Visual workflow cards with icon, status chip, key nodes, tags, and last change info
- Multi-select with batch actions for status, color, tagging, and delete
- Color-coded nested folders with drag-ready metadata (uses workflow settings, no external DB)
- Inline version drawer and collaborator sheet powered by n8n REST endpoints
- Advanced search filters (name, status, color, tags, date range ready hook) and quick status counts
- Optional build target for per-user userscript installation

## Repository Layout
```
src/
  api/          REST adapters for workflows, tags, users
  bootstrap/    DOM mounting helpers for editor injection
  components/   UI building blocks (grid, filters, drawers, batch toolbar)
  composables/  Shared logic like batch workflows actions
  features/     Toggleable feature modules (color coding, collaboration, etc.)
  stores/       Pinia stores for workflows + folders
  utils/        Date, node, and metadata helpers (Vitest coverage example included)
docs/
  ARCHITECTURE.md  Full design notes, principles, compatibility model
```

## Installation
Quick-start instructions:
1. `pnpm install` (or `npm install`) to fetch dependencies.
2. `pnpm build` to produce `dist/n8n-ux-enhancer.es.js` and `dist/n8n-ux-enhancer.umd.js`.
3. Copy the bundle into your n8n instance (e.g. `~/.n8n/custom/n8n-ux-enhancer.js`).
4. Set `N8N_EDITOR_CUSTOM_EXTENSIONS=/custom/n8n-ux-enhancer.js` and restart n8n.
   - Alternatively, host the bundle elsewhere and append via `config.json` as described in [docs/INSTALLATION.md](docs/INSTALLATION.md).

Userscript flavour:
```
pm run build:userscript
```
Drops `dist/n8n-ux-enhancer.user.js`, ready for Tampermonkey/Greasemonkey.

## Development
```
pm install
npm run dev
```
Launches Vite on your local machine with HMR. The plugin auto-mounts against any open n8n editor at `http://localhost:5678` when served via the dev server (configure the `N8N_EDITOR_CUSTOM_EXTENSIONS` env var to point at the dev server URL).

Linting & tests:
```
npm run lint
npm run test
```
Vitest sample coverage is under `src/utils/__tests__` and is set up for expansion.

## Compatibility & Metadata
- Uses only public `/rest` endpoints and stores additional UX metadata under `workflow.settings.uiPlugin.uxEnhancer`.
- Generic fallback logic keeps the stock list untouched if the plugin fails to load.
- Clearing the metadata is safe: remove the `uxEnhancer` key from workflow settings or delete the `_plugin_folders` helper workflow (created on demand for global folder metadata).

## Next Steps / Extensibility
- Toggle features by tree-shaking modules in `features/`
- Extend `BatchActionBar` to add workflow duplication with reference rewrites (see architecture doc Bonus)
- Hook custom dashboards via `features/dashboard` (placeholder namespace ready)

For a deeper dive, consult [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
