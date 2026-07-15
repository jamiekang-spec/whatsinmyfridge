import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import CuisineListScreen from '../screens/CuisineListScreen';
import CuisineDetailScreen from '../screens/CuisineDetailScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';
import type { RecipeDetailParams } from './types';

export type ExploreStackParamList = RecipeDetailParams & {
  CuisineList: undefined;
  CuisineDetail: { cuisineId: string };
};

const Stack = createNativeStackNavigator<ExploreStackParamList>();

export default function ExploreStackNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { color: colors.textPrimary },
      }}
    >
      <Stack.Screen name="CuisineList" component={CuisineListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="CuisineDetail" component={CuisineDetailScreen} options={{ title: '' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}
