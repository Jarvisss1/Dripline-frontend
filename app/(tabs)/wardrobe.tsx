// app/(tabs)/wardrobe.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  Alert,
  StyleSheet,
} from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { Plus } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// API Service Hook
const useApi = () => {
  const { getToken } = useAuth();
  const authenticatedFetch = useCallback(
    async (endpoint: string, options: RequestInit = {}) => {
      const token = await getToken();
      const headers = { ...options.headers, Authorization: `Bearer ${token}` };
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "API request failed");
      }
      return response.json();
    },
    [getToken]
  );
  return { authenticatedFetch };
};

const WardrobeItem = ({ item }: { item: any }) => (
  <View style={styles.itemContainer}>
    <Image
      source={{
        uri:
          item.image_url.replace("storage.example.com", "placehold.co") +
          `?text=${item.category}`,
      }}
      style={styles.itemImage}
      resizeMode="cover"
    />
  </View>
);

const AddItemButton = ({ onAdded }: { onAdded: (newItem: any) => void }) => {
  const { authenticatedFetch } = useApi();
  const [isUploading, setIsUploading] = useState(false);

  const handleAddItem = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    setIsUploading(true);
    const asset = result.assets[0];
    const formData = new FormData();
    formData.append("file", {
      uri: asset.uri,
      name: asset.fileName || "upload.jpg",
      type: asset.mimeType || "image/jpeg",
    } as any);

    try {
      const newItem = await authenticatedFetch("/wardrobe/add-item", {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
      Alert.alert("Success", "Item added to your wardrobe!");
      onAdded(newItem);
    } catch (error: any) {
      Alert.alert("Upload Failed", error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Pressable onPress={handleAddItem} style={styles.addButton}>
      {isUploading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Plus size={32} color="white" />
      )}
    </Pressable>
  );
};

type WardrobeItemType = {
  id: string;
  image_url: string;
  category: string;
  // add other properties if needed
};

export default function WardrobeScreen() {
  const [wardrobe, setWardrobe] = useState<WardrobeItemType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { authenticatedFetch } = useApi();

  const fetchWardrobe = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await authenticatedFetch("/wardrobe");
      setWardrobe(data);
    } catch (error: any) {
      Alert.alert("Error", "Could not fetch your wardrobe.");
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedFetch]);

  useFocusEffect(
    useCallback(() => {
      fetchWardrobe();
    }, [fetchWardrobe])
  );

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={wardrobe}
        renderItem={({ item }) => <WardrobeItem item={item} />}
        keyExtractor={(item) => item?.id}
        numColumns={2}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Your wardrobe is empty.</Text>
            <Text style={styles.emptySubtext}>
              Tap the '+' to add your first item!
            </Text>
          </View>
        )}
      />
      <AddItemButton
        onAdded={(newItem) => setWardrobe((prev) => [newItem, ...prev])}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  itemContainer: {
    aspectRatio: 1,
    width: "50%",
    padding: 4,
  },
  itemImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  addButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#000000",
    borderRadius: 9999,
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 128,
  },
  emptyText: {
    fontSize: 18,
    color: "#6B7280",
  },
  emptySubtext: {
    color: "#9CA3AF",
  },
});
