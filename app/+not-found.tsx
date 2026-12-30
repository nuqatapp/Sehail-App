import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "سهيل" }} />
      <View style={styles.container}>
        <Text style={styles.title}>ما لقينا هالصفحة</Text>
        <Link href="/" style={styles.link}>
          ارجع للمجلس
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: Colors.bg.primary },
  title: { fontFamily: "Cairo_700Bold", fontSize: 20, color: Colors.text.primary },
  link: { marginTop: 15, paddingVertical: 15, fontFamily: "Cairo_600SemiBold", fontSize: 16, color: Colors.primary.green },
});
