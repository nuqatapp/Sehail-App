import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState, useCallback } from "react";
import { I18nManager } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { queryClient } from "@/lib/query-client";
// Imported one by one: the package's main file would put all eight weights in the app.
import { Cairo_400Regular } from "@expo-google-fonts/cairo/400Regular";
import { Cairo_600SemiBold } from "@expo-google-fonts/cairo/600SemiBold";
import { Cairo_700Bold } from "@expo-google-fonts/cairo/700Bold";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import Colors from "@/constants/colors";
import AppSplash from "@/components/AppSplash";
import { keepWorkingOffline } from "@/lib/web-offline";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "رجوع", headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="prep-gear"
        options={{
          headerShown: true,
          headerTitle: "إحتياجات الرحلة",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="star-guide"
        options={{
          headerShown: true,
          headerTitle: "دليل الملاحة",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="guide-detail"
        options={{
          headerShown: true,
          headerTitle: "التفاصيل",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="first-five"
        options={{
          headerShown: true,
          headerTitle: "أول ٥ دقائق",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="quick-id"
        options={{
          headerShown: true,
          headerTitle: "تعرّف بسرعة",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="favorites"
        options={{
          headerShown: true,
          headerTitle: "المفضلة",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="compass"
        options={{
          headerShown: true,
          headerTitle: "البوصلة والموقع",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="quiz"
        options={{
          headerShown: true,
          headerTitle: "الكويز",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="badges"
        options={{
          headerShown: true,
          headerTitle: "الإنجازات",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="where-am-i"
        options={{
          headerShown: true,
          headerTitle: "وين أنا؟",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="how-to"
        options={{
          headerShown: true,
          headerTitle: "كيف تسوي؟",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="trip"
        options={{
          headerShown: true,
          headerTitle: "رحلتك",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="species"
        options={{
          headerShown: true,
          headerTitle: "انتبه منه",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="photo-credits"
        options={{
          headerShown: true,
          headerTitle: "مين صوّر",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          headerShown: true,
          headerTitle: "الإعدادات",
          headerStyle: { backgroundColor: Colors.primary.green },
          headerTintColor: Colors.primary.gold,
          headerTitleStyle: { fontFamily: "Cairo_700Bold" },
          presentation: "card",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  const [showSplash, setShowSplash] = useState(true);

  useEffect(keepWorkingOffline, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <StatusBar style="dark" />
            <RootLayoutNav />
            {showSplash && <AppSplash onFinish={handleSplashFinish} />}
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
