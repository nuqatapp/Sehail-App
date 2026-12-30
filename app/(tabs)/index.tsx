import React, { useCallback, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";
import HomeTile from "@/components/home/HomeTile";
import SkyHero from "@/components/home/SkyHero";
import TipCard from "@/components/home/TipCard";

const SETTINGS_KEY = "sehail_settings";

function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={styles.sectionTitle}>
      {children}
    </Text>
  );
}

/** المجلس: the home screen. Urgent actions first, then before, during and after the trip. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [showTip, setShowTip] = useState(true);

  // Read again on every visit, so the switch in Settings takes effect at once.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light"); // the sky is dark here, the other tabs are light
      AsyncStorage.getItem(SETTINGS_KEY)
        .then((saved) => setShowTip(saved ? (JSON.parse(saved).dailyTips ?? true) : true))
        .catch(() => {});
      return () => setStatusBarStyle("dark");
    }, []),
  );

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
        showsVerticalScrollIndicator={false}
      >
        <SkyHero
          topInset={insets.top}
          onPrepare={() => router.push("/prep-gear")}
          onSettings={() => router.push("/settings")}
        />

        <View style={styles.body}>
          <Animated.View entering={FadeInDown.duration(400)} style={styles.row}>
            <HomeTile filled title="فزعة" subtitle="أرقام الطوارئ" icon="call" color="#C0392B" onPress={() => router.push("/(tabs)/emergency")} />
            <HomeTile filled title="وين أنا؟" subtitle="ووش أسوي هنا" icon="navigate" color={Colors.primary.green} onPress={() => router.push("/where-am-i")} />
            <HomeTile filled title="أول ٥ دقائق" subtitle="لدغة، ضياع" icon="flash" color="#9A5B12" onPress={() => router.push("/first-five")} />
          </Animated.View>

          {showTip && <TipCard />}

          <SectionTitle>قبل الطلعة</SectionTitle>
          <View style={styles.row}>
            <HomeTile title="احتياجات الرحلة" subtitle="قوائم التجهيز" icon="briefcase-outline" onPress={() => router.push("/prep-gear")} />
            <HomeTile title="معلومات تهمك" subtitle="كائنات ونباتات ومخاطر" icon="leaf-outline" onPress={() => router.push("/(tabs)/guide")} />
          </View>
          <View style={styles.row}>
            <HomeTile title="رحلتك" subtitle="شف وش ممكن تقابل، ونزّل الصور قبل ما تطلع" icon="images-outline" onPress={() => router.push("/trip")} />
          </View>

          <SectionTitle>وأنت في البر</SectionTitle>
          <View style={styles.row}>
            <HomeTile title="كيف تسوي؟" subtitle="بالرسم" icon="hand-left-outline" onPress={() => router.push("/how-to")} />
            <HomeTile title="تعرّف بسرعة" subtitle="وش شفت؟" icon="search-outline" onPress={() => router.push("/quick-id")} />
          </View>
          <View style={styles.row}>
            <HomeTile title="البوصلة" subtitle="ونقاطك" icon="compass-outline" onPress={() => router.push("/compass")} />
            <HomeTile title="دليل الملاحة" subtitle="بالنجوم" icon="moon-outline" onPress={() => router.push("/star-guide")} />
          </View>

          <SectionTitle>تعلّم وتسلّى</SectionTitle>
          <View style={styles.row}>
            <HomeTile title="سوالف سهيل" subtitle="قصص وتكتيكات" icon="flame-outline" color="#A8741A" onPress={() => router.push("/(tabs)/stories")} />
            <HomeTile title="اختبر معلوماتك" subtitle="كويزات" icon="help-circle-outline" color="#A8741A" onPress={() => router.push("/quiz")} />
          </View>
          <View style={styles.row}>
            <HomeTile title="إنجازاتي" subtitle="شارات وتحديات" icon="trophy-outline" color="#A8741A" onPress={() => router.push("/badges")} />
            <HomeTile title="المفضلة" subtitle="اللي حفظته" icon="star-outline" color="#A8741A" onPress={() => router.push("/favorites")} />
          </View>

          <View style={styles.ad} accessibilityRole="image" accessibilityLabel="إعلان">
            <Image source={require("@/assets/images/ad-banner.jpg")} style={styles.adImage} contentFit="cover" />
            <Text style={styles.adTag}>إعلان</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  body: { paddingHorizontal: 14, paddingTop: 16, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  row: { flexDirection: "row", gap: 10 },
  sectionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    lineHeight: 28,
    color: Colors.text.dark,
    marginTop: 8,
  },
  ad: { borderRadius: 20, overflow: "hidden", marginTop: 8 },
  adImage: { width: "100%", height: 170 },
  adTag: {
    position: "absolute",
    top: 10,
    start: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    fontFamily: "Cairo_600SemiBold",
    fontSize: 11,
    lineHeight: 20,
    color: "#FFFFFF",
  },
});
