import { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";

import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, getGrade } from "../constants/theme";

const EXAM_TYPES = ["Quiz", "Midterm", "Final"];
const HOURS = [1, 2, 3, 4];

export default function ManageMarks() {
  const db = useSQLiteContext();

  const [marks, setMarks] = useState([]);

  const [subject, setSubject] = useState("");
  const [examType, setExamType] = useState("Midterm");
  const [mark, setMark] = useState("");
  const [hours, setHours] = useState(3);

  // null = adding a new mark, a number = editing that mark
  const [selectedId, setSelectedId] = useState(null);

  // READ: Load all marks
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

  useFocusEffect(
    useCallback(() => {
      loadMarks();
    }, [loadMarks])
  );

  // Clear the input fields
  function clearForm() {
    setSubject("");
    setExamType("Midterm");
    setMark("");
    setHours(3);
    setSelectedId(null);
  }

  // CREATE or UPDATE a mark
  async function saveMark() {
    const number = Number(mark);

    // Validation
    if (subject.trim() === "") {
      Alert.alert("Invalid Input", "Please enter the subject name.");
      return;
    }

    if (mark.trim() === "" || !Number.isInteger(number) || number < 0 || number > 100) {
      Alert.alert("Invalid Input", "The mark must be a whole number from 0 to 100.");
      return;
    }

    try {
      if (selectedId === null) {
        // CREATE
        await db.runAsync(
          "INSERT INTO marks (subject, examType, mark, hours) VALUES (?, ?, ?, ?)",
          subject.trim(),
          examType,
          number,
          hours
        );
        Alert.alert("Success", "Mark added!");
      } else {
        // UPDATE
        await db.runAsync(
          `UPDATE marks
           SET subject = ?, examType = ?, mark = ?, hours = ?
           WHERE id = ?`,
          subject.trim(),
          examType,
          number,
          hours,
          selectedId
        );
        Alert.alert("Success", "Mark updated!");
      }

      clearForm();
      await loadMarks();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not save the mark.");
    }
  }

  // Fill the form with an existing mark
  function editMark(item) {
    setSelectedId(item.id);
    setSubject(item.subject);
    setExamType(item.examType);
    setMark(item.mark.toString());
    setHours(item.hours);
  }

  // DELETE a mark
  async function deleteMark(id) {
    try {
      await db.runAsync("DELETE FROM marks WHERE id = ?", id);

      if (selectedId === id) {
        clearForm();
      }

      await loadMarks();
      Alert.alert("Success", "Mark deleted!");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not delete the mark.");
    }
  }

  // Ask for confirmation before deleting
  function confirmDelete(item) {
    Alert.alert(
      "Delete Mark",
      `Are you sure you want to delete ${item.subject} (${item.examType})?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMark(item.id),
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* ---------- FORM ---------- */}
      <View style={styles.form}>
        <View style={styles.formHeader}>
          <Ionicons
            name={selectedId === null ? "add-circle" : "create"}
            size={26}
            color={COLORS.primary}
          />
          <Text style={styles.title}>
            {selectedId === null ? "Add New Mark" : `Editing Mark #${selectedId}`}
          </Text>
        </View>

        <Text style={styles.label}>Subject</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Mobile Computing"
          placeholderTextColor="#94A3B8"
          value={subject}
          onChangeText={setSubject}
        />

        <Text style={styles.label}>Exam Type</Text>
        <View style={styles.row}>
          {EXAM_TYPES.map((type) => (
            <Pressable
              key={type}
              style={[styles.option, examType === type && styles.selected]}
              onPress={() => setExamType(type)}
            >
              <Text style={[styles.optionText, examType === type && styles.selectedText]}>
                {type}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Mark (0 - 100)</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 85"
          placeholderTextColor="#94A3B8"
          value={mark}
          onChangeText={setMark}
          keyboardType="number-pad"
          maxLength={3}
        />

        <Text style={styles.label}>Credit Hours</Text>
        <View style={styles.row}>
          {HOURS.map((h) => (
            <Pressable
              key={h}
              style={[styles.option, hours === h && styles.selected]}
              onPress={() => setHours(h)}
            >
              <Text style={[styles.optionText, hours === h && styles.selectedText]}>
                {h}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.button} onPress={saveMark}>
          <Ionicons name="save" size={20} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            {selectedId === null ? "Add Mark" : "Save Changes"}
          </Text>
        </Pressable>

        {selectedId !== null && (
          <Pressable onPress={clearForm}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        )}
      </View>

      {/* ---------- LIST ---------- */}
      <Text style={styles.subtitle}>Saved Marks ({marks.length})</Text>

      {marks.length === 0 && (
        <Text style={styles.empty}>No marks saved yet.</Text>
      )}

      {marks.map((item) => {
        const grade = getGrade(item.mark);

        return (
          <View
            key={item.id}
            style={[styles.card, selectedId === item.id && styles.selectedCard]}
          >
            <View style={[styles.circle, { backgroundColor: grade.color }]}>
              <Text style={styles.circleText}>{item.mark}</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.subject}>{item.subject}</Text>
              <Text style={styles.info}>
                {item.examType} • {item.hours} hour(s)
              </Text>
            </View>

            <Pressable
              style={[styles.iconButton, { backgroundColor: COLORS.primaryLight }]}
              onPress={() => editMark(item)}
            >
              <Ionicons name="pencil" size={18} color={COLORS.primary} />
            </Pressable>

            <Pressable
              style={[styles.iconButton, { backgroundColor: "#FEE2E2" }]}
              onPress={() => confirmDelete(item)}
            >
              <Ionicons name="trash" size={18} color={COLORS.danger} />
            </Pressable>
          </View>
        );
      })}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
  },
  form: {
    backgroundColor: COLORS.card,
    padding: 18,
    borderRadius: 18,
    marginTop: 16,
    marginBottom: 8,
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.muted,
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 13,
    fontSize: 15,
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  option: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionText: {
    color: COLORS.muted,
    fontWeight: "600",
  },
  selected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectedText: {
    color: "#FFFFFF",
  },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 14,
    marginTop: 22,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancel: {
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 14,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginVertical: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedCard: {
    borderColor: COLORS.primary,
  },
  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
  },
  circleText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  subject: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  info: {
    color: COLORS.muted,
    marginTop: 3,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  empty: {
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 10,
  },
});
