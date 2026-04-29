import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

interface StatusBadgeProps {
  status: 'Alive' | 'Dead' | 'unknown';
}

/**
 * A small colored dot + label indicating if a character is Alive, Dead, or Unknown.
 * Green dot = Alive, Red dot = Dead, Gray dot = Unknown.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const dotColor =
    status === 'Alive'
      ? Colors.status.alive
      : status === 'Dead'
        ? Colors.status.dead
        : Colors.status.unknown;

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <ThemedText style={styles.text}>{status}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: 13,
    textTransform: 'capitalize',
  },
});
