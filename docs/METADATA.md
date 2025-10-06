# Metadata Schema

All plugin-specific state is persisted inside `workflow.settings.uiPlugin.uxEnhancer`.

```ts
interface PluginMetadata {
  color?: string;              // Hex color applied to cards + folder fallback
  status?: string;             // Workflow lifecycle label (validated, in-progress, etc.)
  icon?: string;               // Optional emoji or short code for cards
  folderPath?: string[];       // Hierarchical folder path managed by the plugin
  tags?: string[];             // Additional tags beyond native n8n tags
  spotlightNodes?: string[];   // Nodes to highlight in the preview chips
  collaborators?: string[];    // User IDs with quick-share shortcuts
  notes?: string;              // Free-form notes (not surfaced yet)
}
```

- Unknown properties are ignored, enabling forward compatibility.
- Folder metadata uses a synthetic helper workflow `_plugin_folders` for global preferences (colors, ordering). Delete it to reset without touching real workflows.
- When the plugin is absent, n8n safely ignores `uiPlugin.uxEnhancer`.
