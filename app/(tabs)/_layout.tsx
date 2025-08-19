// app/(tabs)/_layout.tsx
import React from "react";
import { Tabs } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";
import { Pressable, StyleSheet } from "react-native";
import { Shirt, Wand2, LogOut } from "lucide-react-native";

export default function TabLayout() {
  const { signOut } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#000",
        headerRight: () => (
          <Pressable onPress={() => signOut()} style={styles.logoutButton}>
            <LogOut size={24} color="black" />
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen
        name="wardrobe"
        options={{
          title: "Wardrobe",
          tabBarIcon: ({ color }) => <Shirt size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="recommend"
        options={{
          title: "Recommend",
          tabBarIcon: ({ color }) => <Wand2 size={28} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    marginRight: 16,
  },
});
