import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";
import SehailIcon from "@/components/brand/SehailIcon";
import SehailName from "@/components/brand/SehailName";

/** Icon and name at the top of the inner tabs. */
export default function LogoHeader() {
  return (
    <Animated.View accessibilityRole="header" accessibilityLabel="سهيل" entering={FadeInDown.duration(400)} style={styles.container}>
      <View style={styles.row}>
        <SehailName size={24} color={Colors.primary.green} />
        <SehailIcon size={44} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 12 },
});
