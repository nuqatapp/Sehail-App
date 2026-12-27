/**
 * Where the full photos live online.
 *
 * The web version reads them from its own address. The phone apps need a full
 * address: set EXPO_PUBLIC_PHOTO_HOST when building. The default is the test
 * site. Choose the final host before the stores (see docs/FLOOR_PLAN.md).
 */
import { Platform } from "react-native";

const HOST = process.env.EXPO_PUBLIC_PHOTO_HOST ?? "https://sehail-rethink.netlify.app";

export const onlinePhoto = (file: string): string => `${Platform.OS === "web" ? "" : HOST}/photos/${file}`;
