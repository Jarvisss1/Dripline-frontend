// app/(auth)/_layout.tsx
import { Slot } from "expo-router";
import React from "react";

// This is a "pass-through" layout for the authentication group.
// It renders the child route (e.g., sign-in or sign-up) without any
// additional navigation elements like a header or tab bar.
export default function AuthLayout() {
  return <Slot />;
}
