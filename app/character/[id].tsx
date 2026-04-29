/**
 * CHARACTER DETAIL SCREEN
 *
 * This screen fetches a single character by ID from the URL params.
 * It shows the full character profile with image, stats, origin, and episode list.
 */

import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { StatusBadge } from '@/components/StatusBadge';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApi } from '@/hooks/useApi';
import { getCharacterById } from '@/services/api';

export default function CharacterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  const { data: character, loading, error } = useApi(
    () => getCharacterById(Number(id)),
    [id]
  );

  if (loading || !character) {
    return (
      <View style={[styles.full, { backgroundColor: colors.background }]}>
        <LoadingSpinner message="Loading character..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.full, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ThemedText style={{ fontSize: 48 }}>😵</ThemedText>
          <ThemedText>Character not found</ThemedText>
        </View>
      </View>
    );
  }

  const episodeCount = character.episode.length;

  return (
    <ScrollView
      style={[styles.full, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      {/* Hero Image */}
      <Image
        source={{ uri: character.image }}
        style={styles.heroImage}
        contentFit="cover"
        transition={400}
      />

      {/* Character Info */}
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <ThemedText style={styles.name}>{character.name}</ThemedText>
          <StatusBadge status={character.status} />
        </View>

        {/* Info Grid */}
        <View style={[styles.grid, { borderColor: colors.cardBorder }]}>
          <InfoItem label="Species" value={character.species} colors={colors} />
          <InfoItem label="Gender" value={character.gender} colors={colors} />
          <InfoItem label="Origin" value={character.origin.name} colors={colors} />
          <InfoItem label="Location" value={character.location.name} colors={colors} />
          <InfoItem label="Episodes" value={`${episodeCount} episode${episodeCount !== 1 ? 's' : ''}`} colors={colors} />
          <InfoItem label="Created" value={new Date(character.created).toLocaleDateString()} colors={colors} />
        </View>

        {/* Episode List */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: Colors.portal.green }]}>
            Episode Appearances
          </ThemedText>
          <View style={styles.episodeGrid}>
            {character.episode.map((epUrl, i) => {
              const epNum = epUrl.split('/').pop();
              return (
                <View key={i} style={[styles.epChip, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                  <ThemedText style={[styles.epText, { color: colors.text }]}>EP {epNum}</ThemedText>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function InfoItem({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={infoStyles.item}>
      <ThemedText style={[infoStyles.label, { color: colors.subtle }]}>{label}</ThemedText>
      <ThemedText style={infoStyles.value} numberOfLines={2}>{value}</ThemedText>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  item: { width: '48%', gap: 2, marginBottom: 16 },
  label: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 15, fontWeight: '600' },
});

const styles = StyleSheet.create({
  full: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  heroImage: { width: '100%', height: 320, backgroundColor: '#2a2a40' },
  content: { padding: 20, gap: 20 },
  nameRow: { gap: 8 },
  name: { fontSize: 28, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, paddingTop: 16, justifyContent: 'space-between' },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  episodeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  epChip: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  epText: { fontSize: 13, fontWeight: '600' },
});
