import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Button,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/HomeStack';
import { getJobs, addJob, deleteJob } from '../utils/jobApi'; // <-- import deleteJob
import { getOfflinePosts, clearOfflinePosts } from '../utils/storage';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  HomeStackParamList,
  'Home'
>;

export default function HomeScreen() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const navigation = useNavigation<HomeScreenNavigationProp>();

  /**
   * Fetch jobs from backend (or from cache if offline).
   */
  const fetchJobsOnline = async () => {
    try {
      const data = await getJobs();
      setJobs(data);
    } catch (error) {
      Alert.alert('Fetch Error', 'Failed to fetch jobs. Showing cached data if available.');
    }
  };

  /**
   * Sync offline jobs that were queued up.
   */
  const syncOfflinePosts = useCallback(async () => {
    const queuedPosts = await getOfflinePosts();
    if (queuedPosts.length === 0) return;

    for (const postJob of queuedPosts) {
      try {
        await addJob(postJob);
      } catch (error) {
        Alert.alert('Sync Error', 'Some offline posts failed to sync.');
        return;
      }
    }

    await clearOfflinePosts();
    await fetchJobsOnline();
  }, []);

  /**
   * Handle immediate local deletion after successful server response.
   */
  const handleDelete = async (jobId: number) => {
    try {
      // 1. Call backend to delete
      await deleteJob(jobId);

      // 2. If successful, remove from local list
      setJobs((prevJobs) => prevJobs.filter((job) => job.id !== jobId));
    } catch (error) {
      Alert.alert('Delete Error', 'Failed to delete job on server.');
      console.error('Error deleting job:', error);
    }
  };

  /**
   * Listen for network changes; if we go back online, sync offline posts
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = !(state.isConnected && state.isInternetReachable);
      setIsOffline(offline);
      if (!offline) syncOfflinePosts();
    });
    return () => {
      unsubscribe();
    };
  }, [syncOfflinePosts]);

  /**
   * Initial fetch
   */
  useEffect(() => {
    fetchJobsOnline();
  }, []);

  /**
   * Set up WebSocket once, on mount, to get new jobs in real-time.
   */
  useEffect(() => {
    // Replace with your server IP if needed, e.g. ws://10.0.2.2:2506 for an Android emulator
    const socket = new WebSocket('ws://172.30.254.131:2506');

    socket.onopen = () => {
      console.log('WebSocket connected');
    };

    socket.onerror = (error) => {
      console.error('WebSocket error', error);
    };

    // Whenever the server broadcasts a new job
    socket.onmessage = (event) => {
      try {
        const newJob = JSON.parse(event.data);
        // If there's an ID, assume it's a new job
        if (newJob?.id) {
          // Add only if not in our list
          setJobs((prevJobs) => {
            const exists = prevJobs.some((j) => j.id === newJob.id);
            return exists ? prevJobs : [...prevJobs, newJob];
          });
        }
      } catch (err) {
        console.error('Failed to parse WS data:', err);
      }
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, []);

  /**
   * Rendering
   */
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Job Listings</Text>

      {isOffline && (
        <Text style={styles.offlineText}>
          You are offline. Showing cached data, if available.
        </Text>
      )}

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.jobItem}
              onPress={() => navigation.navigate('JobDetail', { id: item.id })}
            >
              <Text>ID: {item.id}</Text>
              <Text>Title: {item.title}</Text>
              <Text>Company: {item.company}</Text>
            </TouchableOpacity>
            <Button title="Delete" onPress={() => handleDelete(item.id)} />
          </View>
        )}
      />

      <View style={{ marginTop: 20 }}>
        <Button
          title="Post New Job"
          onPress={() => navigation.navigate('PostJob')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  offlineText: {
    color: 'red',
    marginBottom: 10,
  },
  row: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobItem: {
    flex: 1,
    marginRight: 10,
  },
});
