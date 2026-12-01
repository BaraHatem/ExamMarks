import { useState, useCallback } from "react";
import { View, Text, FlatList, Alert, StyleSheet } from "react-native";

import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, getGrade } from "../constants/theme";

export default function MyMarks() {
  const db = useSQLiteContext();

  const [marks, setMarks] = useState([]);

  // READ: Load all marks from SQLite
  const loadMarks = useCallback(async () => {
    try {
      const results = await db.getAllAsync(
        "SELECT * FROM marks ORDER BY id DESC"
      );
      setMarks(results);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not load marks.");
    }
  }, [db]);

  // Reload every time this tab becomes active
  useFocusEffect(
    useCallback(() => {
      loadMarks();
    }, [loadMarks])
  );

  return (
    <FlatList
      style={styles.container}
      data={marks}
      keyExtractor={(item) => item.id.toString()}

      ListHeaderComponent={
        <View style={styles.banner}>
          <Ionicons name="school" size={34} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>My Exam Marks</Text>
            <Text style={styles.bannerText}>
              {marks.length} exam(s) saved on this phone
            </Text>
          </View>
        </View>
      }

      renderItem={({ item }) => {
        const grade = getGrade(item.mark);

        return (
          <View style={[styles.card, { borderLeftColor: grade.color }]}>
            {/* Mark circle */}
            <View style={[styles.circle, { backgroundColor: grade.color }]}>
              <Text style={styles.circleText}>{item.mark}</Text>
            </View>

            {/* Exam info */}
            <View style={{ flex: 1 }}>
              <Text style={styles.subject}>{item.subject}</Text>

              <View style={styles.row}>
                <Text style={styles.chip}>{item.examType}</Text>
                <Text style={styles.hours}>{item.hours} credit hour(s)</Text>
              </View>
            </View>

            {/* Letter grade */}
            <Text style={[styles.letter, { color: grade.color }]}>
              {grade.letter}
            </Text>
          </View>
        );
      }}

      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Ionicons name="document-text-outline" size={60} color="#CBD5E1" />
          <Text style={styles.empty}>No marks yet.</Text>
          <Text style={styles.emptySmall}>Add your first exam from the Manage tab.</Text>
        </View>
      }

      contentContainerStyle={{ paddingBottom: 30 }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.primary,
    padding: 20,
    borderRadius: 18,
    marginTop: 16,
    marginBottom: 16,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  bannerText: {
    color: "#C7D2FE",
    marginTop: 4,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderLeftWidth: 5,
  },
  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  circleText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 18,
  },
  subject: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chip: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
  },
  hours: {
    color: COLORS.muted,
    fontSize: 13,
  },
  letter: {
    fontSize: 28,
    fontWeight: "bold",
  },
  emptyBox: {
    alignItems: "center",
    marginTop: 40,
    gap: 6,
  },
  empty: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.muted,
  },
  emptySmall: {
    color: COLORS.muted,
  },
});
