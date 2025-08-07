import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { queueOfflinePost } from '../utils/storage';
import { addJob } from '../utils/jobApi';

export default function PostJobScreen() {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('open');
  const [applicants, setApplicants] = useState('0');
  const [location, setLocation] = useState('');

  const handlePostJob = async () => {
    const jobData = {
      title,
      company,
      description,
      status,
      applicants: parseInt(applicants, 10),
      location,
    };

    // Check network status
    const netInfo = await NetInfo.fetch();
    const isOffline = !(netInfo.isConnected && netInfo.isInternetReachable);

    if (isOffline) {
      await queueOfflinePost(jobData);
      Alert.alert('Offline', 'Job saved locally. It will be posted when online.');
    } else {
      try {
        await addJob(jobData); // Using jobApi.ts method
        Alert.alert('Success', 'Job posted successfully');
      } catch (error) {
        Alert.alert('Error', 'Could not post job.');
      }
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>Post a New Job</Text>

      <Text>Title</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        value={title}
        onChangeText={setTitle}
      />

      <Text>Company</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        value={company}
        onChangeText={setCompany}
      />

      <Text>Description</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        value={description}
        onChangeText={setDescription}
      />

      <Text>Status</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        value={status}
        onChangeText={setStatus}
      />

      <Text>Applicants</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        keyboardType="numeric"
        value={applicants}
        onChangeText={setApplicants}
      />

      <Text>Location</Text>
      <TextInput
        style={{ borderWidth: 1, marginVertical: 5, padding: 8 }}
        value={location}
        onChangeText={setLocation}
      />

      <Button title="Submit" onPress={handlePostJob} />
    </View>
  );
}
