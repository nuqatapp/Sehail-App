/** Opens every screen once, so a screen that crashes on start is caught here. */
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};

jest.mock("expo-router", () => {
  const { useEffect } = jest.requireActual<typeof import("react")>("react");
  return {
    router: { push: (...a: unknown[]) => mockPush(...a), back: () => {} },
    useRouter: () => ({ push: mockPush, back: () => {} }),
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (run: () => void | (() => void)) => useEffect(run, [run]),
  };
});
jest.mock("@react-navigation/native", () => {
  const { useEffect } = jest.requireActual<typeof import("react")>("react");
  return { useFocusEffect: (run: () => void | (() => void)) => useEffect(run, [run]) };
});
jest.mock("react-native-reanimated", () => jest.requireActual("react-native-reanimated/mock"));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
const mockLocation = {
  useForegroundPermissions: () => [{ granted: true }, async () => ({ granted: true })],
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: true, status: "granted" })),
  getLastKnownPositionAsync: jest.fn(async () => null),
  getCurrentPositionAsync: jest.fn(async () => ({ coords: { latitude: 21.6, longitude: 39.15, accuracy: 900 } })),
  watchHeadingAsync: jest.fn(async () => ({ remove: () => {} })),
  watchPositionAsync: jest.fn(async () => ({ remove: () => {} })),
  Accuracy: { Low: 2, High: 4 },
};
jest.mock("expo-location", () => mockLocation);
const mockKept = new Set<string>();
jest.mock("@/lib/photo-store", () => ({
  savedPhotos: async () => [...mockKept],
  savePhoto: async (photo: { file: string }) => void mockKept.add(photo.file),
  removePhotos: async (files: string[]) => files.forEach((f) => mockKept.delete(f)),
  savedPhotoAddress: (file: string) => `file:///${file}`,
}));

afterEach(() => {
  cleanup();
  mockParams = {};
  mockPush.mockClear();
});

const load = (path: string) => (jest.requireActual(path) as { default: React.ComponentType }).default;

describe("every screen opens", () => {
  test.each([
    "(tabs)/index", "(tabs)/emergency", "(tabs)/guide", "(tabs)/stories", "where-am-i", "how-to", "first-five",
    "prep-gear", "quick-id", "compass", "star-guide", "quiz", "badges", "favorites", "settings", "trip", "species", "photo-credits",
  ])("%s", async (name) => {
    const Screen = load(`../../app/${name}`);
    render(<Screen />);
    await waitFor(() => expect(screen.toJSON()).not.toBeNull());
  });
});

test("the page of one danger opens", async () => {
  mockParams = { id: "fg14", name: "سمكة الحجر", description: "وصف", action: "تصرف", source: "مصدر", dangerLevel: "high" };
  const Screen = load("../../app/guide-detail");
  render(<Screen />);
  await waitFor(() => screen.getByText("تصرف"));
  // Its picture card carries the same name.
  expect(screen.getAllByText("سمكة الحجر")).toHaveLength(2);
});

describe("وين أنا؟", () => {
  test("one tap in Jeddah shows Jeddah's sea and hiking, and 911", async () => {
    const Screen = load("../../app/where-am-i");
    render(<Screen />);
    expect(mockLocation.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
    fireEvent.press(screen.getByLabelText("حدد مدينتي"));
    await waitFor(() => screen.getByText("أنت في جدة"));
    screen.getByText("البحر");
    screen.getByText("الهايكنج");
    screen.getByText("911");
  });

  test("saying no to location still leaves the city list", async () => {
    mockLocation.requestForegroundPermissionsAsync.mockResolvedValueOnce({ granted: false, status: "denied" });
    const Screen = load("../../app/where-am-i");
    render(<Screen />);
    fireEvent.press(screen.getByLabelText("حدد مدينتي"));
    await waitFor(() => screen.getByText(/ما أخذنا إذن الموقع/));
    fireEvent.press(screen.getByLabelText("اختر الرياض"));
    screen.getByText("حافة العالم");
  });

  test("a danger opens its page", async () => {
    const Screen = load("../../app/where-am-i");
    render(<Screen />);
    fireEvent.press(screen.getByLabelText("اختر جدة"));
    fireEvent.press(screen.getByLabelText("وش تسوي مع سمكة الحجر"));
    expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({ pathname: "/guide-detail" }));
  });
});

test("كيف تسوي؟ switches between the two guides", () => {
  const Screen = load("../../app/how-to");
  render(<Screen />);
  screen.getByText("دخّل الطرف في الحلقة من تحت لفوق.");
  fireEvent.press(screen.getByLabelText("وين تروح زبالتك؟"));
  screen.getByText("كل شي جبته معك يرجع معك، حتى بقايا الأكل.");
});

describe("رحلتك", () => {
  test("shows the size, downloads, then removes", async () => {
    mockParams = { habitat: "sea", region: "makkah" };
    const Screen = load("../../app/trip");
    render(<Screen />);
    const download = await waitFor(() => screen.getByLabelText(/^نزّل الصور، .* ميجا$/));
    screen.getByLabelText("افتح سمكة الحجر");
    expect(screen.queryByLabelText("افتح العقرب الأصفر")).toBeNull();
    fireEvent.press(download);
    await waitFor(() => screen.getByText("صور رحلتك في جوالك"));
    expect(mockKept.size).toBeGreaterThan(0);
    fireEvent.press(screen.getByLabelText(/^احذف صور/));
    await waitFor(() => screen.getByLabelText(/^نزّل الصور/));
    expect(mockKept.size).toBe(0);
  });

  test("moving from the sea to the desert keeps the region, and Riyadh has no sea", async () => {
    mockParams = { habitat: "desert", region: "riyadh" };
    const Screen = load("../../app/trip");
    render(<Screen />);
    fireEvent.press(screen.getByLabelText("البحر"));
    expect(screen.queryByLabelText("الرياض")).toBeNull();
    screen.getByLabelText("افتح سمكة الحجر");
  });
});

describe("one animal or plant", () => {
  const open = async (id: string) => {
    mockParams = { id };
    const Screen = load("../../app/species");
    render(<Screen />);
    await waitFor(() => screen.getByText("المصادر"));
  };

  test("photos, photographer, first step and 997", async () => {
    await open("horned_viper");
    expect(screen.getAllByLabelText("صورة الأفعى المقرنة")).toHaveLength(2);
    expect(screen.getAllByText(/^تصوير /)).toHaveLength(2);
    screen.getByText("أول خطوة");
    screen.getByLabelText("اتصل بالإسعاف 997");
  });

  test("no first step is shown where no health source gives one", async () => {
    await open("camel_spider");
    expect(screen.queryByText("أول خطوة")).toBeNull();
  });

  test("with no photo, the words are still there", async () => {
    await open("arabian_cobra");
    screen.getByText("ما لقينا صورة نقدر نستخدمها. اقرأ الوصف زين.");
  });

  test("with no internet the tiny picture stays and a line says why", async () => {
    await open("wolf");
    fireEvent(screen.getByLabelText("صورة الذئب العربي"), "error", { nativeEvent: { error: "offline" } });
    screen.getByText("الصورة الكبيرة تحتاج نت، أو نزّلها قبل الرحلة.");
  });
});

test("الحرمل in the guide shows both plants", async () => {
  mockParams = { id: "fg7", name: "الحرمل", description: "وصف", action: "تصرف", source: "مصدر", dangerLevel: "medium" };
  const Screen = load("../../app/guide-detail");
  render(<Screen />);
  await waitFor(() => screen.getByLabelText("افتح الحرمل"));
  screen.getByLabelText("افتح الحرمل الأبيض الزهر");
});
