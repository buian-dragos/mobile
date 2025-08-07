import { useQuery } from "react-query";
import { getRecipe } from "../api/recipes";
import { View, Text, StyleSheet } from "react-native";

export default function RecipeDetailsScreen({ route }: { route: any }) {
  const { id } = route.params;
  const { data: recipe, isLoading, error } = useQuery(["recipe", id], () => getRecipe(id));

  if (isLoading) return <Text style={styles.loadingText}>Loading...</Text>;
  if (error) return <Text style={styles.errorText}>Error fetching recipe</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{recipe.title}</Text>
      <Text style={styles.date}>{recipe.date}</Text>
      <Text style={styles.ingredients}>{recipe.ingredients}</Text>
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
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  date: {
    fontSize: 14,
    color: "#777",
    marginBottom: 16,
  },
  ingredients: {
    fontSize: 16,
    lineHeight: 24,
    color: "#444",
  },
});
