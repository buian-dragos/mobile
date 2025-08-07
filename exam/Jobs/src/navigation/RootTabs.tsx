import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeStack from "./HomeStack"; // The stack we just created
import JobSeekerScreen from "../screens/JobSeekerScreen";
import AnalyticsScreen from "../screens/AnalyticsScreen";

export type RootTabParamList = {
  HomeStack: undefined;
  JobSeeker: undefined;
  Analytics: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="HomeStack"
        component={HomeStack}
        options={{ title: "Home" }}
      />
      <Tab.Screen
        name="JobSeeker"
        component={JobSeekerScreen}
        options={{ title: "Job Seeker" }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ title: "Analytics" }}
      />
    </Tab.Navigator>
  );
}
