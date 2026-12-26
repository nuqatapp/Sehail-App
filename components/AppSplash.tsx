import React, { useEffect } from "react";
import { I18nManager, Platform, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
  Easing,
} from "react-native-reanimated";
import SehailIcon from "@/components/brand/SehailIcon";
import SehailName from "@/components/brand/SehailName";
import { useLogo } from "@/lib/logo-choice";

/**
 * Props for the Sehail splash experience.
 */
export interface AppSplashProps {
  /** Callback fired after the exit animation completes. */
  onFinish: () => void;
  /** The proverb behind the name, shown under it. */
  tagline?: string;
  /** Secondary supporting line shown beneath the tagline. */
  subtitle?: string;
  /** Bidi direction used by web rendering and logical layout. */
  dir?: "ltr" | "rtl";
  /** Accessibility label for the splash as a single announcement. */
  accessibilityLabel?: string;
  /** Accessibility label for the logo image. */
  logoAccessibilityLabel?: string;
  /** Optional test id for automation. */
  testID?: string;
}

/**
 * Animated full-screen splash view used during app bootstrap.
 */
export default function AppSplash({
  onFinish,
  tagline = "إذا طلع سهيل لا تأمن السيل",
  subtitle = "دليلك في البر والبحر",
  dir = I18nManager.isRTL ? "rtl" : "ltr",
  accessibilityLabel = "شاشة بدء تطبيق سهيل",
  logoAccessibilityLabel = "شعار تطبيق سهيل",
  testID,
}: AppSplashProps) {
  const { logo } = useLogo();
  const logoScale = useSharedValue(0.7);
  const logoOpacity = useSharedValue(0);
  const nameOpacity = useSharedValue(0);
  const nameTranslateY = useSharedValue(12);
  const line1Opacity = useSharedValue(0);
  const line1TranslateY = useSharedValue(10);
  const line2Opacity = useSharedValue(0);
  const line2TranslateY = useSharedValue(10);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.2)) });

    nameOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    nameTranslateY.value = withDelay(400, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));

    line1Opacity.value = withDelay(800, withTiming(1, { duration: 500 }));
    line1TranslateY.value = withDelay(800, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));

    line2Opacity.value = withDelay(1100, withTiming(1, { duration: 500 }));
    line2TranslateY.value = withDelay(1100, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));

    screenOpacity.value = withDelay(2800, withTiming(0, { duration: 400 }, () => {
      runOnJS(onFinish)();
    }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const nameStyle = useAnimatedStyle(() => ({
    opacity: nameOpacity.value,
    transform: [{ translateY: nameTranslateY.value }],
  }));

  const line1Style = useAnimatedStyle(() => ({
    opacity: line1Opacity.value,
    transform: [{ translateY: line1TranslateY.value }],
  }));

  const line2Style = useAnimatedStyle(() => ({
    opacity: line2Opacity.value,
    transform: [{ translateY: line2TranslateY.value }],
  }));

  const screenStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View
      {...(Platform.OS === "web" ? { dir } : {})}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
      importantForAccessibility="yes"
      testID={testID}
      style={[styles.container, screenStyle]}
    >
      <LinearGradient colors={["#020F0B", "#06301F", "#0B7043"]} style={StyleSheet.absoluteFill} />
      <View style={styles.content}>
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <SehailIcon option={logo} size={104} accessibilityLabel={logoAccessibilityLabel} />
        </Animated.View>
        <Animated.View style={[styles.name, nameStyle]}>
          <SehailName height={84} />
        </Animated.View>
        <View style={styles.taglineContainer}>
          <Animated.Text style={[styles.tagline, line1Style]}>
            {tagline}
          </Animated.Text>
          <Animated.Text style={[styles.taglineSub, line2Style]}>{subtitle}</Animated.Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#06301F",
    zIndex: 100,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  content: {
    alignItems: "center",
    width: "100%",
    maxWidth: 360,
  },
  logoContainer: {
    marginBottom: 16,
  },
  name: {
    marginBottom: 20,
  },
  taglineContainer: {
    alignItems: "center",
    gap: 4,
    width: "100%",
  },
  tagline: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 18,
    color: "#EFCF7E",
    textAlign: "center",
  },
  taglineSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 16,
    color: "#E4EFE8",
    textAlign: "center",
  },
});
