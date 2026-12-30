/**
 * Sehail is Arabic, so every screen runs right to left, on the phone and on the web.
 *
 * The rule for screens: write a row in reading order, first thing on the right,
 * and use "start" and "end", never "left" and "right". Do not use
 * textAlign: "right": phones swap it to the left when the app is right to left.
 *
 * Import this file first in app/_layout.tsx. The web version of React Native
 * always answers "left to right", and the menus and titles believe it, so the
 * answer is corrected here.
 */
import { I18nManager, Platform } from "react-native";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

if (Platform.OS === "web") {
  Object.assign(I18nManager, {
    isRTL: true,
    getConstants: () => ({ isRTL: true, doLeftAndRightSwapInRTL: true }),
  });
  if (typeof document !== "undefined") {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
  }
}
