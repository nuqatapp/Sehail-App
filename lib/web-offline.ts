/**
 * Web test version only: lets the page open with no internet after one visit.
 * The phone apps do not need this, because all their content is inside the app.
 */
import { Platform } from "react-native";

export function keepWorkingOffline(): void {
  if (Platform.OS !== "web" || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // Offline support is a bonus on the web. Without it the page still works online.
  });
}
