import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { HomeStackParamList } from '../navigation/HomeStack';import { getJob, deleteJob } from '../utils/jobApi';
import { getJobsFromStorage, saveJobsToStorage } from '../utils/storage';

type JobDetailRouteProp = RouteProp<HomeStackParamList, 'JobDetail'>;

export default function JobDetailScreen() {
  const route = useRoute<JobDetailRouteProp>();
  const navigation = useNavigation();
  const { id } = route.params;
  const [job, setJob] = useState<any>(null);

  const fetchJobDetail = async () => {
    try {
      const data = await getJob(id); // Fetch job using jobApi.ts
      setJob(data);

      // Update local storage with the newly fetched details
      const storedJobs = await getJobsFromStorage();
      const updatedJobs = storedJobs.map(j => (j.id === id ? data : j));
      await saveJobsToStorage(updatedJobs);
    } catch (error) {
      // If offline or not found online, fall back to local storage
      const storedJobs = await getJobsFromStorage();
      const foundJob = storedJobs.find(j => j.id === id);
      if (foundJob) {
        setJob(foundJob);
      } else {
        Alert.alert('Error', 'Job not found online or offline.');
      }
    }
  };

  const handleDelete = async () => {
    try {
      await deleteJob(id); // Use jobApi.ts method
      // Remove from local storage
      const storedJobs = await getJobsFromStorage();
      const filteredJobs = storedJobs.filter(j => j.id !== id);
      await saveJobsToStorage(filteredJobs);

      Alert.alert('Deleted', 'Job deleted successfully.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Delete Error', 'Cannot delete job offline or server error.');
    }
  };

  useEffect(() => {
    fetchJobDetail();
  }, []);

  if (!job) {
    return (
      <View style={{ flex: 1, padding: 16 }}>
        <Text>Loading job details...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text>ID: {job.id}</Text>
      <Text>Title: {job.title}</Text>
      <Text>Company: {job.company}</Text>
      <Text>Description: {job.description}</Text>
      <Text>Status: {job.status}</Text>
      <Text>Applicants: {job.applicants}</Text>
      <Text>Location: {job.location}</Text>
    </View>
  );
}
