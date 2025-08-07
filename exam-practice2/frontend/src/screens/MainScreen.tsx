import { useQuery, useMutation, useQueryClient } from "react-query";
import { getRecipes, addRecipe, editRecipe, deleteRecipe } from "../api/recipes";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, TextInput, Button, Alert } from "react-native";
import { useEffect, useState } from "react";
import socket from "../utils/socket";

export default function MainScreen({ navigation }: any) {
  const queryClient = useQueryClient();
  const { data: recipes,refetch, isLoading, error } = useQuery("recipes", getRecipes);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<any>(null);
  const [form, setForm] = useState({ title: "", ingredients: "", category: "", date: "", rating: "" });

  useEffect(() => {
    if (!socket) return;
  
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
  
      console.log("📨 WebSocket update:", data);
  
      Alert.alert("Recipe Updated", `${data.title} (${data.category})`, [{ text: "OK" }]);
  
      // 🚀 Instead of `invalidateQueries`, force a UI update
      refetch();
    };
  
    return () => {
      socket.onmessage = null; // Cleanup
    };
  }, [refetch]); // Ensure `refetch` is a dependency
  
  
  // Function to reset the form
  const resetForm = () => {
    setForm({ title: "", ingredients: "", category: "", date: "", rating: "" });
  };

  // Add Recipe Mutation
  const addRecipeMutation = useMutation(addRecipe, {
    onSuccess: () => {
      queryClient.invalidateQueries("recipes");
      setModalVisible(false);
      resetForm();
    },
  });

  // Edit Recipe Mutation
  const editRecipeMutation = useMutation(({ id, updatedRecipe }: any) => editRecipe(id, updatedRecipe), {
    onSuccess: () => {
      queryClient.invalidateQueries("recipes");
      setModalVisible(false);
      setEditingRecipe(null);
      resetForm();
    },
  });

  // Delete Recipe Mutation
  const deleteRecipeMutation = useMutation(deleteRecipe, {
    onSuccess: () => {
      queryClient.invalidateQueries("recipes");
    },
  });

  const handleSubmit = () => {
    if (editingRecipe) {
      editRecipeMutation.mutate({ id: editingRecipe.id, updatedRecipe: form });
    } else {
      addRecipeMutation.mutate(form);
    }
  };

  const openEditModal = (recipe: any) => {
    setEditingRecipe(recipe);
    setForm(recipe);
    setModalVisible(true);
  };

  const openAddModal = () => {
    setEditingRecipe(null);
    resetForm();
    setModalVisible(true);
  };

  if (isLoading) return <Text style={styles.loadingText}>Loading...</Text>;
  if (error) return <Text style={styles.errorText}>Error fetching recipes</Text>;

  return (
    <View style={styles.container}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.recipeItem} onPress={() => navigation.navigate("RecipeDetails", { id: item.id })}>
            <Text style={styles.recipeTitle}>{item.title}</Text>
            <Text style={styles.recipeCategory}>{item.category}</Text>
            <View style={styles.buttonContainer}>
              <Button title="Edit" onPress={() => openEditModal(item)} />
              <Button title="Delete" color="red" onPress={() => deleteRecipeMutation.mutate(item.id)} />
            </View>
          </TouchableOpacity>
        )}
      />

      <Button title="Add Recipe" onPress={openAddModal} />

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{editingRecipe ? "Edit Recipe" : "Add Recipe"}</Text>
          <TextInput
            style={styles.input}
            placeholder="Title"
            value={form.title}
            onChangeText={(text) => setForm({ ...form, title: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Ingredients"
            value={form.ingredients}
            onChangeText={(text) => setForm({ ...form, ingredients: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Category"
            value={form.category}
            onChangeText={(text) => setForm({ ...form, category: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Date (YYYY-MM-DD)"
            value={form.date}
            onChangeText={(text) => setForm({ ...form, date: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Rating"
            keyboardType="numeric"
            value={form.rating}
            onChangeText={(text) => setForm({ ...form, rating: text })}
          />
          <Button title={editingRecipe ? "Update" : "Add"} onPress={handleSubmit} />
          <Button title="Cancel" color="gray" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
  );
}


// Regular React Native styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 20,
  },
  recipeItem: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  recipeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  recipeCategory: {
    fontSize: 14,
    color: "#666",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "white",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
  },
});
