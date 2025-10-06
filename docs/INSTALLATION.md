# Installation Guide

## Prerequisites
- An n8n self-hosted instance (any modern release)
- Ability to add UI custom extensions (available in n8n 0.200+)
- Node.js 18+ locally if you plan to rebuild the bundle yourself

## 1. Build or Download the Bundle
Option A: Build locally
```
git clone <repo>
cd n8n-ux-enhancer
npm install
npm run build
```
This yields `dist/n8n-ux-enhancer.es.js`.

Option B: Use a pre-built artifact (drop-in JS file supplied in releases).

## 2. Place the Bundle in Your Instance
1. Copy the JS (and optional CSS) bundle into `~/.n8n/custom/` on the host running n8n.
2. (Optional) If running inside Docker, mount the bundle into `/home/node/.n8n/custom/`.

## 3. Register the Extension
Add the bundle to the `N8N_EDITOR_CUSTOM_EXTENSIONS` environment variable:
```
N8N_EDITOR_CUSTOM_EXTENSIONS=/custom/n8n-ux-enhancer.es.js
```
Multiple extensions can be comma-separated.

Alternatively, define the extension in `config.json`:
```json
{
  "editor": {
    "customExtensions": [
      "/custom/n8n-ux-enhancer.es.js"
    ]
  }
}
```

## 4. Restart n8n
Restart the service (`pm2`, `systemd`, Docker, etc.). Once the editor reloads, the plugin appears as a floating "Workflow Explorer" panel in the bottom-right.

## 5. Optional: Userscript Deployment
For per-user installs without touching the server:
1. Run `npm run build:userscript`
2. Install the generated `dist/n8n-ux-enhancer.user.js` in Tampermonkey
3. Ensure the `@match` domain matches your n8n host(s)

## 6. Clean Removal / Re-import
- Remove the bundle from `N8N_EDITOR_CUSTOM_EXTENSIONS` and restart.
- Delete `workflow.settings.uiPlugin.uxEnhancer` entries if you need to purge metadata (optional).
- The plugin can be re-imported later without breaking existing workflows; metadata is backwards compatible.

## Troubleshooting
- **Plugin does not load**: Confirm the bundle URL is reachable by the browser (check dev tools Network tab).
- **CORS issues**: Serve the bundle from the same origin or enable proper CORS headers.
- **Metadata write fails**: Verify the logged-in user has workflow edit rights; inspect server logs for REST errors.
