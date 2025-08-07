import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://192.168.1.183:2528";

export const getRecipes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/recipes`);
    await AsyncStorage.setItem("recipes", JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    console.error("Error fetching recipes", error);
    const cachedData = await AsyncStorage.getItem("recipes");
    return cachedData ? JSON.parse(cachedData) : [];
  }
};

export const getRecipe = async (id: number) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/recipe/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching recipe ${id}`, error);
  }
};

export const addRecipe = async (recipe: any) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/recipe`, recipe);
    return response.data;
  } catch (error) {
    console.error("Error adding recipe", error);
    throw error;
  }
};

export const deleteRecipe = async (id: number) => {
  try {
    await axios.delete(`${API_BASE_URL}/recipe/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting recipe ${id}`, error);
    throw error;
  }
};


export const getAllRecipes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/allRecipes`);
    return response.data;
  } catch (error) {
    console.error("Error fetching all recipes", error);
    return [];
  }
};

export const editRecipe = async (id: number, updatedRecipe: any) => {
  try {
    // Delete the old recipe first
    await axios.delete(`${API_BASE_URL}/recipe/${id}`);

    // Create a new recipe with the same ID and updated details
    const response = await axios.post(`${API_BASE_URL}/recipe`, {
      ...updatedRecipe,
      id, // Keep the original ID
    });

    return response.data;
  } catch (error) {
    console.error(`Error updating recipe ${id}`, error);
    throw error;
  }
};


