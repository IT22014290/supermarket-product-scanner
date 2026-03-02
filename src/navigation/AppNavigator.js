import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import CameraScreen from '../screens/CameraScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const CameraStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();

function CameraStackNavigator() {
  return (
    <CameraStack.Navigator screenOptions={{ headerShown: false }}>
      <CameraStack.Screen name="Camera" component={CameraScreen} />
      <CameraStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    </CameraStack.Navigator>
  );
}

function HistoryStackNavigator() {
  return (
    <HistoryStack.Navigator screenOptions={{ headerShown: false }}>
      <HistoryStack.Screen name="HistoryList" component={HistoryScreen} />
      <HistoryStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    </HistoryStack.Navigator>
  );
}

export default function AppNavigator() {
  const { t } = useApp();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'ScanTab') {
              iconName = focused ? 'camera' : 'camera-outline';
            } else if (route.name === 'HistoryTab') {
              iconName = focused ? 'list' : 'list-outline';
            } else if (route.name === 'SettingsTab') {
              iconName = focused ? 'settings' : 'settings-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#1a7c4a',
          tabBarInactiveTintColor: '#999',
          tabBarStyle: {
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
            borderTopWidth: 1,
            borderTopColor: '#eee',
            backgroundColor: '#fff',
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        })}
      >
        <Tab.Screen
          name="ScanTab"
          component={CameraStackNavigator}
          options={{ tabBarLabel: t.scan }}
        />
        <Tab.Screen
          name="HistoryTab"
          component={HistoryStackNavigator}
          options={{ tabBarLabel: t.history }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{ tabBarLabel: t.settings }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
