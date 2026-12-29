import { useSyncExternalStore } from "react";
import { hostPortal } from "./adminHost";

/** Chrome's own install window, kept until the person presses "Install app". */
interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}
let waiting: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (e: InstallEvent | null) => {
  waiting = e;
  listeners.forEach((l) => l());
};

/** Makes admin., packer. and rider. installable, each as an app of its own. The public website is not. */
export function setUpInstall() {
  if (!hostPortal) return;
  // The page starts with the public website's manifest; a staff site uses its own instead.
  const link =
    document.querySelector<HTMLLinkElement>('link[rel="manifest"]') ??
    document.createElement("link");
  link.rel = "manifest";
  link.href = `/${hostPortal}.webmanifest`;
  document.head.append(link);
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    set(e as InstallEvent);
  });
  window.addEventListener("appinstalled", () => set(null));
  if (import.meta.env.PROD && "serviceWorker" in navigator)
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
}

/** Opens the install window, or null when the site is installed or the browser has no such window. */
export function useInstall() {
  const e = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => waiting,
  );
  return (
    e &&
    (() => {
      set(null);
      void e.prompt();
    })
  );
}
