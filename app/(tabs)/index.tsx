/**
 * CHARACTERS TAB — The main screen of the app.
 *
 * This screen demonstrates the core API consumption pattern:
 * 1. Import the API function (getCharacters)
 * 2. Call it when the component loads (useEffect + useState)
 * 3. Render the results in a scrollable list (FlatList)
 * 4. Handle loading, error, and empty states
 * 5. Add search & filter functionality with query parameters
 * 6. Support pagination (load more characters as you scroll)
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { CharacterCard } from '@/components/CharacterCard';
import { SearchBar } from '@/components/SearchBar';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getCharacters, type Character, type CharacterFilters } from '@/services/api';

// The status filter options
const STATUS_FILTERS = ['All', 'Alive', 'Dead', 'Unknown'] as const;

export default function CharactersScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // ─── STATE ───────────────────────────────────────────────
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Debounce search to avoid firing an API call on every keystroke
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Calculate number of columns based on screen width
  const numColumns = width > 900 ? 4 : width > 600 ? 3 : 2;
  const cardGap = 12;
  const horizontalPadding = 16;
  const cardWidth = (width - horizontalPadding * 2 - cardGap * (numColumns - 1)) / numColumns;

  // ─── FETCH CHARACTERS ────────────────────────────────────
  const fetchCharacters = useCallback(
    async (pageNum: number, append: boolean = false) => {
      if (!append) setLoading(true);
      setError(null);

      try {
        const filters: CharacterFilters = {};
        if (debouncedSearch) filters.name = debouncedSearch;
        if (statusFilter !== 'All') filters.status = statusFilter.toLowerCase() as CharacterFilters['status'];

        const data = await getCharacters(pageNum, filters);

        if (append) {
          setCharacters((prev) => [...prev, ...data.results]);
        } else {
          setCharacters(data.results);
        }
        setTotalPages(data.info.pages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch characters');
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, statusFilter]
  );

  // Fetch when filters change (reset to page 1)
  useEffect(() => {
    setPage(1);
    fetchCharacters(1);
  }, [fetchCharacters]);

  // ─── PAGINATION ──────────────────────────────────────────
  const handleLoadMore = () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCharacters(nextPage, true);
  };

  // ─── PULL TO REFRESH ─────────────────────────────────────
  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchCharacters(1);
  };

  // ─── RENDER ──────────────────────────────────────────────

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Title */}
      <View style={styles.titleRow}>
        <ThemedText style={styles.title}>Characters</ThemedText>
        <ThemedText style={[styles.count, { color: Colors.portal.green }]}>
          {characters.length > 0 ? `${characters.length} shown` : ''}
        </ThemedText>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search characters..."
      />

      {/* Status Filter Chips */}
      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((status) => {
          const isActive = statusFilter === status;
          return (
            <Pressable
              key={status}
              onPress={() => setStatusFilter(status)}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? Colors.portal.green : colors.card,
                  borderColor: isActive ? Colors.portal.green : colors.cardBorder,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.chipText,
                  { color: isActive ? '#0f0f1a' : colors.text },
                ]}
              >
                {status}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  if (loading && characters.length === 0) {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        {renderHeader()}
        <LoadingSpinner message="Fetching characters from the multiverse..." />
      </View>
    );
  }

  if (error && characters.length === 0) {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        {renderHeader()}
        <View style={styles.centered}>
          <ThemedText style={styles.errorEmoji}>🛸</ThemedText>
          <ThemedText style={styles.errorText}>No characters found</ThemedText>
          <ThemedText style={[styles.errorSub, { color: colors.subtle }]}>
            Try adjusting your search or filters
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <FlatList
        data={characters}
        keyExtractor={(item) => String(item.id)}
        numColumns={numColumns}
        key={numColumns} // Force re-render when columns change
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        columnWrapperStyle={numColumns > 1 ? { gap: cardGap } : undefined}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <View style={{ width: cardWidth }}>
            <CharacterCard
              character={item}
              onPress={() => router.push(`/character/${item.id}`)}
            />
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
        ListEmptyComponent={
          <View style={styles.centered}>
            <ThemedText style={styles.errorEmoji}>🔍</ThemedText>
            <ThemedText style={[styles.errorSub, { color: colors.subtle }]}>
              No characters match your search
            </ThemedText>
          </View>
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
    paddingBottom: 8,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingTop: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  count: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    gap: 8,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
  },
  errorSub: {
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 20,
  },
});
