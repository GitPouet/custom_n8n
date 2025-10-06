# n8n UX Enhancer Plugin Architecture

## Overview
The n8n UX Enhancer plugin adds an alternative workflow explorer experience on top of the stock n8n editor. It injects a lightweight micro-frontend into the editor UI, calling only public REST endpoints and storing metadata in workflow settings to preserve compatibility with every n8n self-hosted release.

The plugin ships as a single compiled JavaScript bundle (no backend). It can be added to any self-hosted instance by copying the bundle into the `~/.n8n/custom` folder and referencing it through the `N8N_EDITOR_CUSTOM_EXTENSIONS` environment variable, or by sourcing it from any static hosting solution. Removing the plugin only requires deleting the bundle reference.

## Principles
- **Non-invasive**: The plugin never patches n8n core files. It mounts a Vue 3 micro-frontend inside a dedicated DOM node appended to the editor shell.
- **Storage compatible**: All workflow- or folder-specific metadata is stored in the existing `workflow.settings.uiPlugin` (JSON) namespace to avoid schema conflicts.
- **Progressive enhancement**: If the plugin fails to load, the native n8n list continues to function.
- **Version agnostic**: Uses only stable public REST endpoints (`/rest/workflows`, `/rest/workflows/:id`, `/rest/workflows/:id/versions`, `/rest/tags`, `/rest/users`) and feature-detects when newer capabilities are present.
- **Modular**: Features are implemented as independent modules so admins can tree-shake or disable them via configuration.

## High-Level Flow
1. **Bootstrap**: Wait for the stock editor root to mount, append `<div id="n8n-ux-enhancer-root">`, and hydrate the Vue application.
2. **Data hydration**: Fetch workflows, tags, folder metadata, users, and plugin-specific metadata.
3. **State management**: Populate a Pinia store (`useWorkflowStore`) with workflows, computed summaries, color assignments, and selection state.
4. **Rendering**: Display a tabbed panel containing:
   - Grid / preview view with cards and key nodes
   - Folder tree with nested management, visible tags, and color indicators
   - Search/filter toolbar with dynamic chips
   - Versioning & history drawer per workflow
   - Collaborative sharing panel per workflow
5. **Actions**: Trigger batch operations via n8n REST endpoints (`PATCH`, `DELETE`, `POST /share`). All plugin metadata updates write back into `workflow.settings.uiPlugin`.

## Module Breakdown
```
src/
  bootstrap/             // entry point for DOM injection and feature detection
  api/
    client.ts            // Axios instance with CSRF token + credentials
    workflows.ts         // REST wrappers for workflows, bulk update helpers
    tags.ts              // Tag CRUD abstraction
    users.ts             // Users + sharing endpoints
  stores/
    workflowStore.ts     // Workflows, metadata, filters, selection
    folderStore.ts       // Tree state, colors, tags, nested structure
    preferencesStore.ts  // User preferences stored in localStorage
  composables/
    useBatchActions.ts   // Shared logic for move/delete/categorise
    useMetadata.ts       // Read/write helper for `settings.uiPlugin`
  components/
    WorkflowGrid.vue
    WorkflowCard.vue
    WorkflowPreview.vue
    FolderTree.vue
    FilterBar.vue
    VersionDrawer.vue
    CollaborationSheet.vue
  features/
    icons/               // Icon/preview rendering
    multiselect/         // Selection manager + keyboard shortcuts
    colorCoding/
    tags/
    nodePreview/
    nestedFolders/
    search/
    versioning/
    collaboration/
  utils/
    colors.ts
    dates.ts
    nodes.ts             // Maps node types to display names/icons
  styles/
    index.postcss
```

## Key Data Structures
```ts
interface PluginMetadata {
  color?: string;              // Hex color for workflow card
  status?: 'validated' | 'in-progress' | 'abandoned' | string;
  icon?: string;               // Optional icon key
  folderPath?: string[];       // Hierarchical folder path
  tags?: string[];             // Additional plugin tags
  spotlightNodes?: string[];   // Node names to highlight in preview
  collaborators?: string[];    // User IDs with plugin-level permissions
}
```
Stored under `workflow.settings.uiPlugin?.uxEnhancer`.

Folder metadata lives in a synthetic workflow entry with slug `_plugin_folders`, ensuring compatibility with n8n exports. Admins can clear it without affecting native data.

## Feature Mapping
- **Workflow Icon/Preview View**: Provided by `WorkflowGrid` + `WorkflowCard`. Each card uses plugin metadata to display icon, last modified date, status chip, top nodes (calculated via workflow nodes data).
- **Multi-Select Workflows**: `workflowStore.selectedIds` with range selection + keyboard shortcuts. Batch toolbar calls `useBatchActions` helper to cascade the selection.
- **Color Coding**: Colors stored in metadata and mirrored in `FolderTree`. Colors propagate to children via computed fallback.
- **Visible Tags on Folders**: Tag aggregator summarises workflow tags inside each folder, displaying the most frequent labels.
- **Display Key Nodes**: `extractKeyNodes` utility inspects workflow data and highlights trigger + external service nodes.
- **Nested Folder Management**: `FolderTree` renders metadata-driven hierarchy, supports drag-and-drop reorder using `@dnd-kit/core`.
- **Advanced Search & Filtering**: `FilterBar` exposes filters by color, tags, status, updated range; uses computed view in `workflowStore`.
- **Workflow Versioning & History**: `VersionDrawer` fetches versions on demand, surfaces diffs via Monaco diff viewer (lazy loaded).
- **Make.com-style Enhanced UX**: Panels, gestures, quick actions; emphasises keyboard navigation.
- **Basic Collaborative Mode**: `CollaborationSheet` leverages `/rest/workflows/:id/share` endpoint, surfacing role assignments and pending invites. Plugin metadata stores optional notes/roles per collaborator.

## Compatibility & Fallbacks
- Feature-detection ensures versioning endpoints exist before exposing drawers.
- Collaboration falls back to read-only if multi-user is disabled.
- Drag-and-drop gracefully degrades to context menu actions when Pointer Events unsupported.
- All metadata writes are wrapped in retry logic and surfaced via toast notifications.

## Packaging
- Built with Vite → outputs `dist/n8n-ux-enhancer.js` and CSS.
- A manifest JSON (`dist/n8n-ux-enhancer.manifest.json`) lists enabled modules for tree shaking.
- `npm run build:bundle` generates production assets with hashes for cache busting.

## Installation Options
1. **Custom Extension**: Copy bundle into `~/.n8n/custom` and set `N8N_EDITOR_CUSTOM_EXTENSIONS=/custom/n8n-ux-enhancer.js`.
2. **Reverse proxy injection**: Serve bundle from CDN and append `<script>` via `config.json`.
3. **Browser extension**: Optional `dist/userscript.user.js` target for per-user installs.

## Removal & Re-import
- Delete bundle reference and optional metadata workflow (`_plugin_folders`).
- Metadata stored in workflows remains harmless; plugin ignores unknown properties to stay future-proof.

## Bonus Feature Hooks
- **Advanced duplication**: `features/duplication` adds deep copy with reference remap (webhooks, credentials) by calling `/rest/workflows/run` to rebuild IDs.
- **Mini-dashboard**: `features/dashboard` summarises run counts via `/rest/metrics` (if available) or local aggregator.

## Testing Strategy
- Unit tests with Vitest for stores and utilities.
- Component tests with Cypress Component for critical views.
- Integration harness that mocks n8n REST endpoints to validate metadata persistence.

