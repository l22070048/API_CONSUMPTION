/**
 * LOCATIONS TAB
 *
 * Displays all locations from the Rick and Morty universe.
 * Same API pattern as the Characters tab but with location data.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getLocations, type Location } from '@/services/api';

export default function LocationsScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async (pageNum: number, append: boolean = false) => {
    if (!append) setLoading(true);
    setError(null);

    try {
      const data = await getLocations(pageNum);
      if (append) {
        setLocations((prev) => [...prev, ...data.results]);
      } else {
        setLocations(data.results);
      }
      setTotalPages(data.info.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch locations');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const handleLoadMore = () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    fetchData(nextPage, true);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchData(1);
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'planet': return '🪐';
      case 'space station': return '🛸';
      case 'microverse': return '🔬';
      case 'tv': return '📺';
      case 'resort': return '🏖️';
      case 'fantasy town': return '🏰';
      case 'dream': return '💭';
      case 'dimension': return '🌀';
      case 'menagerie': return '🦁';
      case 'game': return '🎮';
      case 'customs': return '🛃';
      case 'daycare': return '👶';
      case 'dwarf planet (celestial dwarf)': return '✨';
      case 'teenyverse': return '🔎';
      case 'box': return '📦';
      case 'spacecraft': return '🚀';
      case 'artificially generated world': return '🤖';
      case 'machine': return '⚙️';
      case 'arcade': return '🕹️';
      case 'spa': return '♨️';
      case 'quadrant': return '🗺️';
      case 'quasar': return '⭐';
      case 'mount': return '⛰️';
      case 'liquid': return '💧';
      case 'convention': return '🎪';
      case 'woods': return '🌲';
      case 'diegesis': return '📖';
      case 'non-diegetic alternative reality': return '🎭';
      case 'nightmare': return '😱';
      case 'asteroid': return '☄️';
      case 'acid plant': return '🧪';
      case 'reality': return '🌍';
      case 'death star': return '💀';
      case 'base': return '🏗️';
      case 'elemental rings': return '💍';
      case 'human': return '👤';
      case 'consciousness': return '🧠';
      case 'memory': return '💾';
      default: return '📍';
    }
  };

  if (loading && locations.length === 0) {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Locations</ThemedText>
        </View>
        <LoadingSpinner message="Scanning the multiverse..." />
      </View>
    );
  }

  return (
    <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <FlatList
        data={locations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText style={styles.title}>Locations</ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.subtle }]}>
              {locations.length} locations discovered
            </ThemedText>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.cardHeader}>
              <ThemedText style={styles.typeIcon}>{getTypeIcon(item.type)}</ThemedText>
              <View style={styles.cardInfo}>
                <ThemedText style={styles.locationName} numberOfLines={1}>
                  {item.name}
                </ThemedText>
                <ThemedText style={[styles.locationType, { color: Colors.portal.green }]}>
                  {item.type || 'Unknown Type'}
                </ThemedText>
              </View>
            </View>
            <View style={styles.cardDetails}>
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: colors.subtle }]}>
                  Dimension
                </ThemedText>
                <ThemedText style={styles.detailValue} numberOfLines={1}>
                  {item.dimension || 'Unknown'}
                </ThemedText>
              </View>
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: colors.subtle }]}>
                  Residents
                </ThemedText>
                <ThemedText style={styles.detailValue}>
                  {item.residents.length}
                </ThemedText>
              </View>
            </View>
          </View>
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.portal.green}
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footer}>
              <LoadingSpinner message="Loading more..." />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 12,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  typeIcon: {
    fontSize: 32,
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  locationName: {
    fontSize: 17,
    fontWeight: '700',
  },
  locationType: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardDetails: {
    flexDirection: 'row',
    gap: 24,
    paddingTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  detailRow: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 20,
  },
});
