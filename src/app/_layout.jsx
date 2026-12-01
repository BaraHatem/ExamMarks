import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";
import { signInAnonymously } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { COLORS } from "../constants/theme";

// Create the SQLite table (runs when the app opens)
async function createDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS marks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      examType TEXT NOT NULL,
      mark INTEGER NOT NULL,
      hours INTEGER NOT NULL
    );
  `);
}

// Tab icon with a colored background when selected
function TabIcon({ name, focused }) {
  return (
    <View
      style={[
        styles.iconBox,
        { backgroundColor: focused ? COLORS.primaryLight : "transparent" },
      ]}
    >
      <Ionicons
        name={focused ? name : `${name}-outline`}
        size={22}
        color={focused ? COLORS.primary : "#94A3B8"}
      />
    </View>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  // Sign in to Firebase anonymously before showing the tabs
  useEffect(() => {
    signInAnonymously(auth)
      .then(() => setReady(true))
      .catch((error) => setError(error.message));
  }, []);

  // Loading screen
  if (!ready) {
    return (
      <View style={styles.loading}>
        <Ionicons name="school" size={70} color={COLORS.primary} />
        <Text style={styles.appName}>Exam Marks</Text>

        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Connecting to Firebase...</Text>
          </>
        )}
      </View>
    );
  }

  return (
    <SQLiteProvider databaseName="marks.db" onInit={createDatabase}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: "#FFFFFF",
          headerTitleAlign: "center",
          headerTitleStyle: { fontWeight: "bold" },

          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: "#94A3B8",
          tabBarLabelStyle: { fontSize: 12, fontWeight: "bold" },
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            height: 70,
            paddingTop: 6,
            paddingBottom: 8,
          },
        }}
      >
        {/* TAB 1: Read marks from SQLite */}
        <Tabs.Screen
          name="index"
          options={{
            title: "My Marks",
            tabBarIcon: ({ focused }) => <TabIcon name="list" focused={focused} />,
          }}
        />

        {/* TAB 2: Insert, update, delete marks in SQLite */}
        <Tabs.Screen
          name="manage"
          options={{
            title: "Manage",
            headerTitle: "Manage Marks",
            tabBarIcon: ({ focused }) => <TabIcon name="create" focused={focused} />,
          }}
        />

        {/* TAB 3: Study groups in Firestore */}
        <Tabs.Screen
          name="groups"
          options={{
            title: "Groups",
            headerTitle: "Study Groups (Cloud)",
            tabBarIcon: ({ focused }) => <TabIcon name="people" focused={focused} />,
          }}
        />

        {/* TAB 4: Statistics + camera tool */}
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ focused }) => <TabIcon name="stats-chart" focused={focused} />,
          }}
        />
      </Tabs>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  iconBox: {
    width: 46,
    height: 32,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
    backgroundColor: COLORS.background,
  },
  appName: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.text,
  },
  loadingText: {
    color: COLORS.muted,
  },
  error: {
    color: COLORS.danger,
    textAlign: "center",
  },
});
