import {
  client,
  database,
  DATABASE_ID,
  HABIT_COMPLETION_ID,
  HABITS_COLLECTION_ID,
  ID,
} from "@/lib/appwrite";
import { useAuth } from "@/lib/authContext";
import { Habit, HabitCompletion } from "@/types/databases.type";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Query } from "react-native-appwrite";
import { Swipeable } from "react-native-gesture-handler";
import { Button, Surface, Text } from "react-native-paper";

const HomeScreen = () => {
  const swieableRef = useRef<{ [key: string]: Swipeable | null }>({});

  const { signOut, user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>();
  const [completedHabit, setCompletedHabit] = useState<string[]>();
  const fetchedHabit = async () => {
    try {
      const res = await database.listDocuments(
        DATABASE_ID || "",
        HABITS_COLLECTION_ID || "",
        [Query.equal("user_id", user?.$id ?? "")]
      );
      // console.log(res.documents);

      setHabits(res.documents as unknown as Habit[]);
    } catch (error) {}
  };

  const renderLeftActions = () => (
    <View style={style.swipeActionLeftStyle}>
      <Feather name="trash" size={32} color={"#fff"} />
    </View>
  );

  const renderRightActions = (id: string) => (
    <View style={style.swipeActionRightStyle}>
      {isHabitCompleted(id) ? (
        <Text style={{ color: "#fff" }}> Completed!</Text>
      ) : (
        <AntDesign name="checkcircleo" size={24} color="black" />
      )}
    </View>
  );

  const handleDeleteHabit = async (id: string) => {
    try {
      await database.deleteDocument(
        DATABASE_ID || "",
        HABITS_COLLECTION_ID || "",
        id
      );
    } catch (error) {
      console.error(error);
    }
  };

  const isHabitCompleted = (habitId: string) => {
    return completedHabit?.includes(habitId);
  };

  const handleAddHabitToCompleted = async (id: string) => {
    if (!user || isHabitCompleted(id)) return;
    try {
      const currentDate = new Date().toISOString();
      await database.createDocument(
        DATABASE_ID || "",
        HABIT_COMPLETION_ID || "",
        ID.unique(),
        {
          habit_id: id,
          user_id: user.$id,
          last_completed: currentDate,
        }
      );

      const habit = habits?.find((h) => h.$id === id);
      if (!habit) return;

      await database.updateDocument(
        DATABASE_ID || "",
        HABITS_COLLECTION_ID || "",
        id,
        {
          streak_count: habit.streak_count + 1,
          last_completed: currentDate,
        }
      );
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCompletedHabit = async () => {
    try {
      const today = new Date().setHours(0, 0, 0, 0);
      const res = await database.listDocuments(
        DATABASE_ID || "",
        HABIT_COMPLETION_ID || "",
        [
          Query.equal("user_id", user?.$id ?? ""),
          Query.greaterThanEqual("last_completed", today),
        ]
      );
      const completions = res.documents as unknown as HabitCompletion[];
      setCompletedHabit(completions?.map((comp) => comp.habit_id));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (user) {
      const habbitChannel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`;
      const subrcirption = client.subscribe(habbitChannel, (response) => {
        if (
          response.events.includes(
            "databases.*.collections.*.documents.*.create"
          )
        ) {
          fetchedHabit();
        } else if (
          response.events.includes(
            "databases.*.collections.*.documents.*.update"
          )
        ) {
          fetchedHabit();
        } else if (
          response.events.includes(
            "databases.*.collections.*.documents.*.delete"
          )
        ) {
          fetchedHabit();
        }
      });

      const completionsChannel = `databases.${DATABASE_ID}.collections.${HABIT_COMPLETION_ID}.documents`;
      const completionsSubscription = client.subscribe(
        completionsChannel,
        (response) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            fetchCompletedHabit();
          }
        }
      );

      fetchCompletedHabit();
      fetchedHabit();

      return () => {
        subrcirption();
      };
    }
  }, [user]);

  return (
    <View style={style.container}>
      <View style={style.header}>
        <Text style={style.title} variant="headlineMedium">
          Today's Habits
        </Text>
        <Button onPress={signOut}>Sign out</Button>
      </View>
      {habits?.length === 0 ? (
        <Text style={style.container}>No Habit,Add new Habit!!</Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {habits?.map((habit, key) => (
            <Swipeable
              ref={(ref) => {
                swieableRef.current[habit.$id] = ref;
              }}
              key={key}
              overshootLeft={false}
              overshootRight={false}
              renderRightActions={() => renderRightActions(habit.$id)}
              renderLeftActions={renderLeftActions}
              onSwipeableOpen={(direction) => {
                if (direction === "left") {
                  handleDeleteHabit(habit.$id);
                } else if (direction === "right") {
                  handleAddHabitToCompleted(habit.$id);
                }
                swieableRef.current[habit.$id]?.close();
              }}
            >
              <Surface
                key={habit.$id}
                elevation={0}
                style={[
                  style.card,
                  isHabitCompleted(habit.$id) && style.cardCompleted,
                ]}
              >
                <View style={style.cardContent}>
                  <Text style={style.titleCard} variant="headlineMedium">
                    {habit.title}
                  </Text>
                  <Text style={style.descriptionCard}>{habit.description}</Text>
                  <View style={style.cardFooter}>
                    <View style={style.streakBadge}>
                      <FontAwesome5 name="fire" size={18} color={"#ff9800"} />
                      <Text style={style.streakText}>
                        {habit.streak_count} day streak
                      </Text>
                    </View>
                    <View style={style.frequencyBadge}>
                      <Text style={style.frequencyText}>
                        {habit.frequency}{" "}
                      </Text>
                    </View>
                  </View>
                </View>
              </Surface>
            </Swipeable>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  title: {
    fontWeight: "bold",
  },
  cardContent: {
    padding: 20,
  },
  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#f7f2fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  titleCard: {
    fontWeight: "bold",
    fontSize: 20,
    marginBottom: 4,
    color: "#22223b",
  },

  descriptionCard: {
    fontSize: 15,
    marginBottom: 16,
    color: "6c6c80",
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: {
    marginLeft: 6,
    color: "#ff9800",
    fontWeight: "bold",
  },
  frequencyBadge: {
    backgroundColor: "#ede7f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  frequencyText: {
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 14,
  },
  swipeActionLeftStyle: {
    justifyContent: "center",
    alignItems: "flex-start",
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingLeft: 16,
  },
  swipeActionRightStyle: {
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    backgroundColor: "#4caf50",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16,
  },
});

export default HomeScreen;
