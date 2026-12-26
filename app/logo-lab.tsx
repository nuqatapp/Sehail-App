import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import SehailIcon from "@/components/brand/SehailIcon";
import SehailName from "@/components/brand/SehailName";
import type { LogoOption } from "@/components/brand/logoPaths";
import { useLogo } from "@/lib/logo-choice";

const OPTIONS: { id: LogoOption; name: string; idea: string }[] = [
  { id: 1, name: "نجمتك", idea: "نفس النجمة، بخط أعرض عشان تبان وهي صغيرة" },
  { id: 2, name: "نجمة كاملة", idea: "بدون حرف، بنور وظل" },
  { id: 3, name: "النجمة فوق الوادي", idea: "حرف س: كثبان ووادي، وسهيل طالع فوقه" },
  { id: 4, name: "الاسم", idea: "النجمة واقفة على اللام" },
];

/** TEST ONLY: tap a logo and the whole app wears it. Remove after Areej chooses. */
export default function LogoLabScreen() {
  const { logo, setLogo } = useLogo();

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hint}>اضغطي على شعار، وارجعي للرئيسية تشوفينه مكانه.</Text>
        {OPTIONS.map(({ id, name, idea }) => {
          const chosen = id === logo;
          return (
            <PressableSurface
              key={id}
              dir="rtl"
              accessibilityLabel={`شعار ${id}: ${name}`}
              accessibilityState={{ selected: chosen }}
              baseStyle={[styles.option, chosen && styles.chosen]}
              onPress={() => setLogo(id)}
            >
              <SehailIcon option={id} size={92} />
              <View style={styles.text}>
                <Text style={styles.name}>{`${id}. ${name}`}</Text>
                <Text style={styles.idea}>{idea}</Text>
                <View style={styles.smallRow}>
                  <SehailIcon option={id} size={40} />
                  <SehailIcon option={id} size={29} />
                </View>
              </View>
              {chosen && <Ionicons name="checkmark-circle" size={26} color={Colors.primary.green} />}
            </PressableSurface>
          );
        })}
        <View style={styles.nameCard}>
          <SehailName height={96} />
          <Text style={styles.nameText}>كتابة الاسم، تمشي مع أي شعار</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 12, paddingBottom: 50, width: "100%", maxWidth: 640, alignSelf: "center" },
  hint: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: Colors.text.primary },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.card.background,
  },
  chosen: { borderColor: Colors.primary.gold },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: "Cairo_700Bold", fontSize: 17, lineHeight: 30, color: Colors.text.dark },
  idea: { fontFamily: "Cairo_400Regular", fontSize: 13, lineHeight: 22, color: Colors.text.secondary },
  smallRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  nameCard: { alignItems: "center", gap: 14, padding: 24, borderRadius: 22, backgroundColor: "#062A1C" },
  nameText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: "#E4EFE8" },
});
