import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface LoadingSpinnerProps {
  message?: string;
}

/**
 * A portal-green themed loading spinner with an optional message.
 */
export function LoadingSpinner({ message = 'Loading...' }: LoadingSpinnerProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={Colors.portal.green} />
      <ThemedText style={[styles.message, { color: colors.subtle }]}>{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 40,
  },
  message: {
    fontSize: 15,
  },
});
