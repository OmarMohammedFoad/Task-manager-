import {
  database,
  DATABASE_ID,
  HABITS_COLLECTION_ID,
  ID,
} from "@/lib/appwrite";

import { useAuth } from "@/lib/authContext";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import {
  Button,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

const FREQ = ["daily", "weekly", "monthy"];

const AddHabbitScreen = () => {
  const [title, setTitle] = useState<string>("");
  const [desc, setDescription] = useState<string>("");
  const [frequency, setFrequency] = useState<string>("");
  const [error, setError] = useState<string>("");

  const { user } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const handleSubmit = async () => {
    if (!user) {
      return;
    }
    try {
      await database.createDocument(
        DATABASE_ID,
        HABITS_COLLECTION_ID,
        ID.unique(),
        {
          user_id: user.$id,
          title,
          description: desc,
          frequency,
          streak_count: 0,
          last_completed: new Date().toISOString(),
          last_created: new Date().toISOString(),
        }
      );

      router.back();
      setTitle(""), setDescription(""), setError("");
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
        return;
      }

      setError("There was an error creating the habit");
    }
  };
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS == "android" ? "height" : "padding"}
    >
      <View>
        <TextInput
          style={styles.input}
          onChangeText={setTitle}
          label="Title"
          mode="outlined"
        />
        <TextInput
          style={styles.input}
          onChangeText={setDescription}
          label="description"
          mode="outlined"
        />
        <View>
          <SegmentedButtons
            onValueChange={(value) => {
              setFrequency(value);
            }}
            style={styles.segmented}
            value={frequency}
            buttons={FREQ.map((freq) => ({
              value: freq,
              label: freq[0].toUpperCase() + freq.slice(1),
            }))}
          />

          <Button
            style={styles.button}
            onPress={handleSubmit}
            disabled={!title || !desc}
            mode="contained"
          >
            Add Habit
          </Button>
          {error && <Text style={{ color: theme.colors.error }}> {error}</Text>}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};
const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    gap: 5,
    justifyContent: "center",
    backgroundColor: "#eaeaea",
  },
  input: {
    marginBottom: 8,
  },
  segmented: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
  },
});
export default AddHabbitScreen;
