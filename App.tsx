import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { Colors } from './src/constants/Colors';
import { ScheduleProvider } from './src/context/ScheduleContext';

// Import Screens
import LoginScreen from './src/screens/LoginScreen';
import Dashboard from './src/screens/student/Dashboard';
import AIPlannerScreen from './src/screens/student/AIPlannerScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0a0502',
          borderTopColor: 'rgba(255,255,255,0.1)',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.accent.gold,
        tabBarInactiveTintColor: Colors.glass.subtext,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={Dashboard} 
        options={{
          tabBarIcon: ({ color }) => <Feather name="grid" size={24} color={color} />,
          tabBarLabel: 'War Room'
        }}
      />
      <Tab.Screen 
        name="Plan" 
        component={AIPlannerScreen} 
        options={{
          tabBarIcon: ({ color }) => <Feather name="cpu" size={24} color={color} />,
          tabBarLabel: 'AI Planner'
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <ScheduleProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Dashboard" component={StudentTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </ScheduleProvider>
  );
}