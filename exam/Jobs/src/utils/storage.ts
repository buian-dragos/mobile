import AsyncStorage from '@react-native-async-storage/async-storage';

const JOBS_KEY = '@jobs_list';
const OFFLINE_POSTS_KEY = '@offline_posts';

// Save job listings locally
export const saveJobsToStorage = async (jobs: any[]) => {
  await AsyncStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
};

// Retrieve job listings from local storage
export const getJobsFromStorage = async (): Promise<any[]> => {
  const data = await AsyncStorage.getItem(JOBS_KEY);
  return data ? JSON.parse(data) : [];
};

// Save a single offline post
export const queueOfflinePost = async (job: any) => {
  const currentQueue = await getOfflinePosts();
  currentQueue.push(job);
  await AsyncStorage.setItem(OFFLINE_POSTS_KEY, JSON.stringify(currentQueue));
};

// Retrieve the offline post queue
export const getOfflinePosts = async (): Promise<any[]> => {
  const data = await AsyncStorage.getItem(OFFLINE_POSTS_KEY);
  return data ? JSON.parse(data) : [];
};

// Clear offline post queue after syncing
export const clearOfflinePosts = async () => {
  await AsyncStorage.removeItem(OFFLINE_POSTS_KEY);
};
