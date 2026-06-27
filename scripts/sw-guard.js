/**
 * Unregister a site-root service worker (e.g. legacy vds-vanilla-engine SW)
 * when this demo runs in a subdirectory such as /vds-demo/.
 * Prevents "Failed to convert value to 'Response'" on missing video/assets.
 */

function getDeployBase(pathname) {
  const path = String(pathname || "").replace(/\\/g, "/");
  const editorIdx = path.indexOf("/editor/posts/");
  if (editorIdx > 0) return path.slice(0, editorIdx).replace(/\/$/, "");

  const slash = path.lastIndexOf("/");
  if (slash <= 0) return "";
  const tail = path.slice(slash + 1);
  if (tail === "" || tail === "index.html") {
    return path.slice(0, slash).replace(/\/$/, "") || "";
  }
  return "";
}

export function guardServiceWorker() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

  const base = getDeployBase(window.location.pathname);
  if (!base) return;

  navigator.serviceWorker
    .getRegistrations()
    .then((regs) =>
      Promise.all(
        regs.map((reg) => {
          try {
            const scopePath = new URL(reg.scope).pathname.replace(/\/$/, "") || "/";
            const basePath = base.replace(/\/$/, "") || "/";
            if (scopePath === "/" || scopePath !== basePath) {
              return reg.unregister().catch(() => false);
            }
          } catch (_) {
            return reg.unregister().catch(() => false);
          }
          return Promise.resolve(false);
        })
      )
    )
    .then(() => {
      if (!window.caches) return;
      return caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => String(key).startsWith("vds-vanilla-engine"))
            .map((key) => caches.delete(key).catch(() => false))
        )
      );
    })
    .catch(() => {});
}
