import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Switch,
  Alert,
  StyleSheet,
} from "react-native";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

import { Ionicons } from "@expo/vector-icons";
import { db } from "../firebaseConfig";
import { COLORS } from "../constants/theme";

export default function StudyGroups() {
  const [groups, setGroups] = useState([]);

  const [groupName, setGroupName] = useState("");
  const [subject, setSubject] = useState("");
  const [members, setMembers] = useState("");
  const [online, setOnline] = useState(false);

  // null = adding a new group, a document ID = editing that group
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);

  const groupsCollection = collection(db, "studyGroups");

  // READ: Listen to the studyGroups collection in real time
  useEffect(() => {
    const unsubscribe = onSnapshot(
      groupsCollection,
      (snapshot) => {
        const data = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }));

        setGroups(data);
      },
      (error) => Alert.alert("Database error", error.message)
    );

    return unsubscribe;
  }, []);

  // Clear the input fields
  function clearForm() {
    setGroupName("");
    setSubject("");
    setMembers("");
    setOnline(false);
    setSelectedId(null);
  }

  // CREATE or UPDATE a study group
  async function saveGroup() {
    const number = Number(members);

    // Validation
    if (groupName.trim() === "" || subject.trim() === "") {
      Alert.alert("Invalid Input", "Please enter the group name and the subject.");
      return;
    }

    if (members.trim() === "" || !Number.isInteger(number) || number < 2 || number > 50) {
      Alert.alert("Invalid Input", "Members must be a whole number from 2 to 50.");
      return;
    }

    const group = {
      groupName: groupName.trim(),
      subject: subject.trim(),
      members: number,
      online: online,
    };

    setBusy(true);

    try {
      if (selectedId === null) {
        // CREATE: Firestore generates the document ID
        await addDoc(groupsCollection, group);
        Alert.alert("Success", "Study group added to the cloud!");
      } else {
        // UPDATE: Use the document ID
        await updateDoc(doc(db, "studyGroups", selectedId), group);
        Alert.alert("Success", "Study group updated!");
      }

      clearForm();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setBusy(false);
    }
  }

  // Fill the form with an existing group
  function editGroup(group) {
    setGroupName(group.groupName);
    setSubject(group.subject);
    setMembers(String(group.members));
    setOnline(group.online);
    setSelectedId(group.id);
  }

  // DELETE: Remove a document using its ID
  async function removeGroup(id) {
    setBusy(true);

    try {
      await deleteDoc(doc(db, "studyGroups", id));

      if (selectedId === id) {
        clearForm();
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setBusy(false);
    }
  }

  // Ask for confirmation before deleting
  function confirmDelete(group) {
    Alert.alert(
      "Delete Study Group",
      `Are you sure you want to delete ${group.groupName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => removeGroup(group.id),
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* ---------- FORM ---------- */}
      <View style={styles.form}>
        <View style={styles.formHeader}>
          <Ionicons name="cloud-upload" size={26} color={COLORS.primary} />
          <Text style={styles.title}>
            {selectedId === null ? "New Study Group" : "Update Study Group"}
          </Text>
        </View>

        <Text style={styles.help}>Saved online in Cloud Firestore.</Text>

        <Text style={styles.label}>Group Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Code Masters"
          placeholderTextColor="#94A3B8"
          value={groupName}
          onChangeText={setGroupName}
        />

        <Text style={styles.label}>Subject</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Databases"
          placeholderTextColor="#94A3B8"
          value={subject}
          onChangeText={setSubject}
        />

        <Text style={styles.label}>Number of Members (2 - 50)</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 4"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          maxLength={2}
          value={members}
          onChangeText={setMembers}
        />

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchTitle}>Online meetings</Text>
            <Text style={styles.help}>
              {online ? "The group meets online" : "The group meets on campus"}
            </Text>
          </View>
          <Switch
            value={online}
            onValueChange={setOnline}
            trackColor={{ true: COLORS.primary }}
          />
        </View>

        <Pressable
          style={[styles.button, busy && { opacity: 0.5 }]}
          onPress={saveGroup}
          disabled={busy}
        >
          <Ionicons name="cloud-done" size={20} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            {selectedId === null ? "Add Group" : "Update Group"}
          </Text>
        </Pressable>

        {selectedId !== null && (
          <Pressable onPress={clearForm} disabled={busy}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        )}
      </View>

      {/* ---------- LIST ---------- */}
      <Text style={styles.subtitle}>Study Groups ({groups.length})</Text>

      {groups.length === 0 && (
        <Text style={styles.empty}>No study groups yet.</Text>
      )}

      {groups.map((group) => (
        <View
          key={group.id}
          style={[styles.card, selectedId === group.id && styles.selectedCard]}
        >
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              <Ionicons name="people" size={22} color={COLORS.primary} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{group.groupName}</Text>
              <Text style={styles.info}>{group.subject}</Text>
            </View>

            <Text
              style={[
                styles.badge,
                group.online
                  ? { backgroundColor: "#DCFCE7", color: COLORS.success }
                  : { backgroundColor: "#FEF3C7", color: "#B45309" },
              ]}
            >
              {group.online ? "Online" : "Campus"}
            </Text>
          </View>

          <Text style={styles.info}>👥 {group.members} members</Text>
          <Text style={styles.id}>Document ID: {group.id}</Text>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.smallButton, { backgroundColor: COLORS.primaryLight }]}
              onPress={() => editGroup(group)}
              disabled={busy}
            >
              <Ionicons name="pencil" size={16} color={COLORS.primary} />
              <Text style={[styles.smallText, { color: COLORS.primary }]}>Edit</Text>
            </Pressable>

            <Pressable
              style={[styles.smallButton, { backgroundColor: "#FEE2E2" }]}
              onPress={() => confirmDelete(group)}
              disabled={busy}
            >
              <Ionicons name="trash" size={16} color={COLORS.danger} />
              <Text style={[styles.smallText, { color: COLORS.danger }]}>Delete</Text>
            </Pressable>
          </View>
        </View>
      ))}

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
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  help: {
    color: COLORS.muted,
    marginTop: 2,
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
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 12,
  },
  switchTitle: {
    fontWeight: "bold",
    color: COLORS.text,
  },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 14,
    marginTop: 20,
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
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    gap: 4,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedCard: {
    borderColor: COLORS.primary,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 6,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },
  info: {
    color: COLORS.muted,
  },
  badge: {
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
  },
  id: {
    color: "#94A3B8",
    fontSize: 11,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  smallButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
  },
  smallText: {
    fontWeight: "bold",
  },
  empty: {
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 10,
  },
});
