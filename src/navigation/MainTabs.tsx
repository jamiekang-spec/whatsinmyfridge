import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';

import FridgeScreen from '../screens/FridgeScreen';
import RecipesStackNavigator from './RecipesStack';
import WasteStatsScreen from '../screens/WasteStatsScreen';
import ExploreStackNavigator from './ExploreStack';

export type RootTabParamList = {
  Fridge: undefined;
  Recipes: undefined;
  WasteStats: undefined;
  Explore: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const tabIcons: Record<keyof RootTabParamList, { outline: keyof typeof Ionicons.glyphMap; filled: keyof typeof Ionicons.glyphMap }> = {
  Fridge: { outline: 'snow-outline', filled: 'snow' },
  Recipes: { outline: 'restaurant-outline', filled: 'restaurant' },
  WasteStats: { outline: 'leaf-outline', filled: 'leaf' },
  Explore: { outline: 'earth-outline', filled: 'earth' },
};

export default function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = tabIcons[route.name as keyof RootTabParamList];
          return <Ionicons name={focused ? icons.filled : icons.outline} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Fridge" component={FridgeScreen} options={{ title: 'Fridge' }} />
      <Tab.Screen name="Recipes" component={RecipesStackNavigator} options={{ title: 'Recipes' }} />
      <Tab.Screen name="WasteStats" component={WasteStatsScreen} options={{ title: 'Waste Stats' }} />
      <Tab.Screen name="Explore" component={ExploreStackNavigator} options={{ title: 'Explore' }} />
    </Tab.Navigator>
  );
}
