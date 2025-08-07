// File: /src/utils/jobApi.ts
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

const API_BASE_URL = "http://172.30.254.131:2506";
const JOBS_CACHE_KEY = "@cachedJobs";

/**
 * Utility to handle & display errors with Alert + console.error
 */
const handleError = (userMessage: string, error: any) => {
  console.error(userMessage, error);
  Alert.alert("Error", userMessage);
};

/**
 * Fetch jobs from the server, cache them locally.
 * If offline/error, returns cached data if available.
 */
export const getJobs = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/jobs`);
    await AsyncStorage.setItem(JOBS_CACHE_KEY, JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    handleError("Failed to fetch jobs from server.", error);
    const cachedJobs = await AsyncStorage.getItem(JOBS_CACHE_KEY);
    return cachedJobs ? JSON.parse(cachedJobs) : [];
  }
};

/**
 * Fetch a single job by ID (no caching).
 */
export const getJob = async (id: number) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/job/${id}`);
    return response.data;
  } catch (error) {
    handleError(`Failed to fetch job (ID: ${id}).`, error);
    throw error;
  }
};

/**
 * Post (create) a new job
 */
export const addJob = async (jobData: any) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/job`, jobData);
    return response.data;
  } catch (error) {
    handleError("Failed to add new job.", error);
    throw error;
  }
};

/**
 * Delete a job by ID
 */
export const deleteJob = async (id: number) => {
  try {
    await axios.delete(`${API_BASE_URL}/job/${id}`);
    return true;
  } catch (error) {
    handleError(`Failed to delete job (ID: ${id}).`, error);
    throw error;
  }
};

/**
 * Get all jobs from /allJobs (no caching).
 */
export const getAllJobs = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/allJobs`);
    return response.data;
  } catch (error) {
    handleError("Failed to fetch all jobs.", error);
    return [];
  }
};
