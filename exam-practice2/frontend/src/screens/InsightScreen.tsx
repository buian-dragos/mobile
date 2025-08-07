import { useQuery } from "react-query";
import { getAllRecipes } from "../api/recipes";
import { View, Text, FlatList, StyleSheet } from "react-native";

export default function InsightsScreen() {
  const { data, isLoading } = useQuery("allRecipes", getAllRecipes);

  if (isLoading) return <Text style={styles.loadingText}>Loading insights...</Text>;

  // Compute total ratings per category
  const categoryRatings: Record<string, number> = {};

  data.forEach((recipe: any) => {
    categoryRatings[recipe.category] = (categoryRatings[recipe.category] || 0) + recipe.rating;
  });

  // Sort categories by total rating
  const sortedCategories = Object.entries(categoryRatings)
    .map(([category, totalRating]) => ({ category, totalRating }))
    .sort((a, b) => b.totalRating - a.totalRating)
    .slice(0, 3); // Get top 3

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Top 3 Categories by Rating</Text>
      <FlatList
        data={sortedCategories}
        keyExtractor={(item) => item.category}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            <Text style={styles.categoryText}>{item.category}</Text>
            <Text style={styles.ratingText}>Total Rating: {item.totalRating.toFixed(1)}</Text>
          </View>
        )}
      />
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
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  itemContainer: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2, // Android shadow
  },
  categoryText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  ratingText: {
    fontSize: 16,
    color: "#666",
  },
});

