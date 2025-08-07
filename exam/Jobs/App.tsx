// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import WebSocketProvider from './src/utils/WebSocketProvider';
import RootTabs from './src/navigation/RootTabs';

export default function App() {
  return (
    <NavigationContainer>
      <WebSocketProvider>
        <RootTabs />
      </WebSocketProvider>
    </NavigationContainer>
  );
}
