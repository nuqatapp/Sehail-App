import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { SPECIES_THUMBS } from "@/data/species-thumbs";
import { onlinePhoto } from "@/lib/photo-host";
import { savedPhotoAddress } from "@/lib/photo-store";
import { creditOf, Species, SpeciesPhoto as Photo } from "@/lib/species";
import { useTrips } from "@/lib/trips";

/**
 * One full photo with its photographer.
 * Uses the copy on the phone, or the online one. With neither, the tiny picture
 * from inside the app stays, and a line says why.
 */
export default function SpeciesPhoto({ species, photo }: { species: Species; photo: Photo }) {
  const { loaded, saved } = useTrips();
  const [missing, setMissing] = useState(false);
  const thumb = SPECIES_THUMBS[species.id];
  const credit = creditOf(photo.file);
  const address = saved.includes(photo.file) ? savedPhotoAddress(photo.file) : onlinePhoto(photo.file);

  return (
    <View style={styles.box}>
      <Image
        accessible
        accessibilityRole="image"
        accessibilityLabel={`صورة ${species.name}`}
        source={!loaded || missing ? thumb : { uri: address }}
        placeholder={thumb}
        placeholderContentFit="cover"
        contentFit="cover"
        transition={150}
        // Online photos are not kept on the phone unless the person downloads the trip.
        cachePolicy="memory"
        onError={() => setMissing(true)}
        style={[styles.photo, { aspectRatio: Math.max(photo.ratio, 0.8) }]}
      />
      {missing && <Text style={styles.offline}>الصورة الكبيرة تحتاج نت، أو نزّلها قبل الرحلة.</Text>}
      {credit && (
        <Text style={styles.credit}>
          تصوير {credit.author}، {credit.licence}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 22, overflow: "hidden", backgroundColor: "#FFFFFF" },
  photo: { width: "100%", backgroundColor: "#D9DED6" },
  offline: {
    paddingHorizontal: 14,
    paddingTop: 10,
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    lineHeight: 25,
    color: "#6B3F0A",
  },
  credit: { paddingHorizontal: 14, paddingVertical: 8, fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 20, color: "#666666" },
});
