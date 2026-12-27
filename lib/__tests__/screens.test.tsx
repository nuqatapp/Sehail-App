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

afterEach(() => {
  cleanup();
  mockParams = {};
  mockPush.mockClear();
});

const load = (path: string) => (jest.requireActual(path) as { default: React.ComponentType }).default;

describe("every screen opens", () => {
  test.each([
    "(tabs)/index", "(tabs)/emergency", "(tabs)/guide", "(tabs)/stories", "where-am-i", "how-to", "first-five",
    "prep-gear", "quick-id", "compass", "star-guide", "quiz", "badges", "favorites", "settings",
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
  await waitFor(() => screen.getByText("سمكة الحجر"));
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
