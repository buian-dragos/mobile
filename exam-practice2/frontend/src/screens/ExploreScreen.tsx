import { useQuery } from "react-query";
import { getAllRecipes } from "../api/recipes";
import { View, Text, FlatList, StyleSheet } from "react-native";

export default function ExploreScreen() {
  const { data, isLoading } = useQuery("allRecipes", getAllRecipes);

  if (isLoading) return <Text style={styles.loadingText}>Loading...</Text>;

  // Ensure TypeScript knows this is a Record<string, number[]>
  const ratingsByMonth: Record<string, number[]> = data?.reduce(
    (acc: Record<string, number[]>, recipe: any) => {
      const month = recipe.date.slice(0, 7); // YYYY-MM
      acc[month] = acc[month] ? [...acc[month], recipe.rating] : [recipe.rating];
      return acc;
    },
    {}
  );

  // Calculate the average rating for each month
  const monthlyRatings = Object.entries(ratingsByMonth || {}).map(([month, ratings]) => ({
    month,
    avgRating: (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(2),
  }));

  return (
    <View style={styles.container}>
      <FlatList
        data={monthlyRatings.sort((a, b) => parseFloat(b.avgRating) - parseFloat(a.avgRating))}
        keyExtractor={(item) => item.month}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            <Text style={styles.monthText}>{item.month}</Text>
            <Text style={styles.ratingText}>{`${item.avgRating} ⭐`}</Text>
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
  itemContainer: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2, // For Android shadow
  },
  monthText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  ratingText: {
    fontSize: 16,
    color: "#666",
  },
});

