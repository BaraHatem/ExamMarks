import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  Linking,
  Alert,
  StyleSheet,
} from "react-native";

import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, getGrade } from "../constants/theme";
import { loadMarks } from "../utils/marksStorage";

export default function Dashboard() {
  const db = useSQLiteContext();

  // ---------- Statistics (from SQLite) ----------
  const [marks, setMarks] = useState([]);

  // ---------- Camera tool (independent of both databases) ----------
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photo, setPhoto] = useState(null);

  // READ marks for the statistics
  const getData = useCallback(async () => {
    try {
      const savedMarks = await loadMarks(db);
      setMarks(savedMarks);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not load statistics.");
    }
  }, [db]);

  // Reload statistics when the tab is opened,
  // and turn the camera off when we leave the tab
  useFocusEffect(
    useCallback(() => {
      getData();

      return () => {
        setCameraOn(false);
        setCameraReady(false);
      };
    }, [getData])
  );

  // Statistic 1: total number of exams
  const totalExams = marks.length;

  // Statistic 2: average mark
  const totalMarks = marks.reduce((sum, item) => sum + item.mark, 0);
  const averageMark = totalExams > 0 ? totalMarks / totalExams : 0;

  const averageGrade = getGrade(averageMark);

  // Ask for camera permission, then open the camera
  async function openCamera() {
    try {
      let result = permission;

      // 1. Request permission if not granted yet
      if (!result.granted) {
        result = await requestPermission();
      }

      // 2. The user denied the permission
      if (!result.granted) {
        Alert.alert(
          "Permission denied",
          "Camera access is needed to photograph your notes."
        );
        return;
      }

      // 3. Permission granted: show the camera
      setPhoto(null);
      setCameraOn(true);
    } catch (error) {
      Alert.alert("Camera Error", "Unable to open the camera.");
    }
  }

  // Take a photograph (shown on screen only, NOT saved in any database)
  async function takePhoto() {
    if (!cameraRef.current || !cameraReady) {
      return;
    }

    try {
      const picture = await cameraRef.current.takePictureAsync();

      if (picture?.uri) {
        setPhoto(picture.uri);
        setCameraOn(false);
        setCameraReady(false);
      }
    } catch (error) {
      Alert.alert("Camera Error", "Unable to take the photograph.");
    }
  }

  return (
    <ScrollView style={styles.container}>
      {/* ---------- STATISTICS ---------- */}
      <Text style={styles.sectionTitle}>📊 My Statistics</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.primary }]}>
          <Ionicons name="document-text" size={26} color="#C7D2FE" />
          <Text style={styles.statNumber}>{totalExams}</Text>
          <Text style={styles.statLabel}>Total Exams</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: averageGrade.color }]}>
          <Ionicons name="trophy" size={26} color="#FFFFFFAA" />
          <Text style={styles.statNumber}>{averageMark.toFixed(1)}</Text>
          <Text style={styles.statLabel}>
            Average Mark {totalExams > 0 ? `(${averageGrade.letter})` : ""}
          </Text>
        </View>
      </View>

      {/* Progress bar for the average */}
      <View style={styles.progressCard}>
        <View style={styles.progressTop}>
          <Text style={styles.progressTitle}>Average progress</Text>
          <Text style={styles.progressValue}>{averageMark.toFixed(1)}%</Text>
        </View>
        <View style={styles.progressBack}>
          <View
            style={[
              styles.progressFill,
              { width: `${averageMark}%`, backgroundColor: averageGrade.color },
            ]}
          />
        </View>
      </View>

      {/* ---------- CAMERA TOOL ---------- */}
      <Text style={styles.sectionTitle}>📷 Notes Camera</Text>

      <View style={styles.toolCard}>
        <Text style={styles.help}>
          Take a quick photo of the lecture board or your notes to read them
          later. The photo is not saved in SQLite or Firestore.
        </Text>

        {/* Camera preview / photo / placeholder */}
        <View style={styles.cameraBox}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.camera} />
          ) : cameraOn ? (
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing="back"
              onCameraReady={() => setCameraReady(true)}
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="camera-outline" size={64} color="#A5B4FC" />
              <Text style={styles.help}>Camera is off</Text>
            </View>
          )}
        </View>

        {/* Permission status */}
        <View style={styles.statusRow}>
          <Ionicons
            name={permission?.granted ? "checkmark-circle" : "alert-circle"}
            size={18}
            color={permission?.granted ? COLORS.success : "#F59E0B"}
          />
          <Text style={styles.status}>
            Camera permission: {permission ? permission.status : "checking..."}
          </Text>
        </View>

        {/* Buttons */}
        {cameraOn ? (
          <Pressable
            style={[styles.button, !cameraReady && { opacity: 0.5 }]}
            onPress={takePhoto}
            disabled={!cameraReady}
          >
            <Ionicons name="camera" size={22} color="#FFFFFF" />
            <Text style={styles.buttonText}>Take Photo</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.button, !permission && { opacity: 0.5 }]}
            onPress={openCamera}
            disabled={!permission}
          >
            <Ionicons name={photo ? "refresh" : "camera"} size={22} color="#FFFFFF" />
            <Text style={styles.buttonText}>
              {photo ? "Take Another Photo" : "Open Notes Camera"}
            </Text>
          </Pressable>
        )}

        {/* Permission denied forever: send the user to the phone settings */}
        {permission && !permission.granted && !permission.canAskAgain && (
          <Pressable
            style={[styles.button, styles.settingsButton]}
            onPress={() => Linking.openSettings()}
          >
            <Ionicons name="settings" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Open Settings</Text>
          </Pressable>
        )}
      </View>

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
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 18,
    borderRadius: 18,
  },
  statNumber: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 8,
  },
  statLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginTop: 2,
  },
  progressCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    marginTop: 12,
  },
  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressTitle: {
    fontWeight: "bold",
    color: COLORS.text,
  },
  progressValue: {
    fontWeight: "bold",
    color: COLORS.muted,
  },
  progressBack: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
  },
  toolCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 18,
  },
  help: {
    color: COLORS.muted,
    lineHeight: 20,
  },
  cameraBox: {
    height: 300,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    overflow: "hidden",
    marginVertical: 14,
  },
  camera: {
    flex: 1,
    width: "100%",
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  status: {
    color: COLORS.muted,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  settingsButton: {
    backgroundColor: COLORS.muted,
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
