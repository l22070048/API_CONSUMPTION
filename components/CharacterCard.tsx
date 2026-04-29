import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { StatusBadge } from '@/components/StatusBadge';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Character } from '@/services/api';

interface CharacterCardProps {
  character: Character;
  onPress: () => void;
}

/**
 * A card component that displays a character's image, name, status, and species.
 * Tapping it triggers navigation to the character detail screen.
 */
export function CharacterCard({ character, onPress }: CharacterCardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Image
        source={{ uri: character.image }}
        style={styles.image}
        contentFit="cover"
        transition={300}
      />
      <View style={styles.info}>
        <ThemedText style={styles.name} numberOfLines={1}>
          {character.name}
        </ThemedText>
        <StatusBadge status={character.status} />
        <ThemedText style={[styles.species, { color: colors.subtle }]} numberOfLines={1}>
          {character.species}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    // Shadow for Android
    elevation: 6,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#2a2a40',
  },
  info: {
    padding: 12,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  species: {
    fontSize: 13,
  },
});
