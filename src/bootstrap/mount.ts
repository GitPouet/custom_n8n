const MOUNT_ID = 'n8n-ux-enhancer-root';

function waitForEditorContainer(): Promise<HTMLElement> {
  return new Promise((resolve) => {
    const existing = document.getElementById(MOUNT_ID);
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const shell = document.querySelector('[data-test-id="workflow-list-wrapper"], main, #app');
      if (!shell) {
        return;
      }

      let mount = document.getElementById(MOUNT_ID);
      if (!mount) {
        mount = document.createElement('div');
        mount.id = MOUNT_ID;
        mount.style.position = 'relative';
        mount.style.zIndex = '19';
        shell.appendChild(mount);
      }

      observer.disconnect();
      resolve(mount);
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });
}

export function ensureMountNode(): HTMLElement | null {
  if (typeof window === 'undefined') {
    return null;
  }

  let mount = document.getElementById(MOUNT_ID);
  if (mount) {
    return mount as HTMLElement;
  }

  waitForEditorContainer().catch((error) => {
    console.error('[n8n-ux-enhancer] Failed to locate editor container', error);
  });

  mount = document.createElement('div');
  mount.id = MOUNT_ID;
  mount.style.position = 'relative';
  mount.style.zIndex = '19';
  document.body.appendChild(mount);
  return mount;
}
