// File: /src/screens/JobSeekerScreen.tsx
import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { getAllJobs } from "../utils/jobApi";

export default function JobSeekerScreen() {
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    // Only fetching online; if you want to guard against offline, handle that logic here
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const allJobs = await getAllJobs();
      // Filter client-side for "open" status
      const openJobs = allJobs.filter((job: any) => job.status === "open");
      setJobs(openJobs);
    } catch (error) {
      console.error("Error fetching 'open' jobs", error);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
      <Text>Title: {item.title}</Text>
      <Text>Location: {item.location}</Text>
      <Text>Status: {item.status}</Text>
      <Text>Applicants: {item.applicants}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Open Jobs</Text>
      <FlatList
        data={jobs}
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
