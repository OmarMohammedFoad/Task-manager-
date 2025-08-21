import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Tabs } from "expo-router";
import React from "react";

export default function TapsLayout() {
  
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: "#f5f5f5",
        },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        // tabBarInactiveTintColor: "coral",

        tabBarStyle: {
          backgroundColor: "#f5f5f5",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: "#6200ee",
        tabBarInactiveBackgroundColor: "#66666",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today's Habbits",
          tabBarIcon: ({ color, focused, size }) =>
            focused ? (
              <MaterialIcons name="calendar-today" size={size} color={color} />
            ) : (
              <MaterialIcons name="calendar-today" size={size} color="black" />
            ),
        }}
      />

      <Tabs.Screen
        name="streaks"
        options={{
          title: "Streaks",
          tabBarIcon: ({ size, color, focused }) =>
            focused ? (
              <MaterialIcons name="add-task" size={size} color={color} />
            ) : (
              <MaterialIcons name="add-task" size={size} color="black" />
            ),
        }}
      />

      <Tabs.Screen
        name="addTask"
        options={{
          title: "Add Task",
          tabBarIcon: ({ size, color, focused }) =>
            focused ? (
              <MaterialIcons
                name="pie-chart-outline"
                size={size}
                color={color}
              />
            ) : (
              <MaterialIcons
                name="pie-chart-outline"
                size={size}
                color="black"
              />
            ),
        }}
      />
    </Tabs>
  );
}
