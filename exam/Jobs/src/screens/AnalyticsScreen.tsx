// File: /src/screens/AnalyticsScreen.tsx
import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { getAllJobs } from "../utils/jobApi";

export default function AnalyticsScreen() {
  const [topJobs, setTopJobs] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const allJobs = await getAllJobs();

      // Sort by status ascending, then applicants descending
      const sortedJobs = allJobs.sort((a: any, b: any) => {
        if (a.status < b.status) return -1;
        if (a.status > b.status) return 1;
        // If status is the same, compare applicants descending
        return b.applicants - a.applicants;
      });

      // Take top 5
      const topFive = sortedJobs.slice(0, 5);
      setTopJobs(topFive);
    } catch (error) {
      console.error("Error fetching analytics", error);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
      <Text>Title: {item.title}</Text>
      <Text>Status: {item.status}</Text>
      <Text>Applicants: {item.applicants}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Top 5 (Sorted by Status asc, Applicants desc)</Text>
      <FlatList
        data={topJobs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  itemContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
});
