/**
 * EPISODES TAB — Lists all episodes grouped by season.
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, SectionList, StyleSheet, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getEpisodes, type Episode } from '@/services/api';

interface SeasonGroup { title: string; data: Episode[]; }

export default function EpisodesScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAllEpisodes = useCallback(async () => {
    setLoading(true);
    try {
      let all: Episode[] = [];
      let pg = 1, total = 1;
      while (pg <= total) {
        const data = await getEpisodes(pg);
        all = [...all, ...data.results];
        total = data.info.pages;
        pg++;
      }
      setEpisodes(all);
    } catch { /* ignore */ } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchAllEpisodes(); }, [fetchAllEpisodes]);

  const grouped: SeasonGroup[] = useMemo(() => {
    const map = new Map<string, Episode[]>();
    episodes.forEach((ep) => {
      const m = ep.episode.match(/S(\d+)/);
      const key = `Season ${m ? parseInt(m[1], 10) : 0}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ep);
    });
    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
  }, [episodes]);

  if (loading) {
    return (
      <View style={[styles.full, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.hdr}><ThemedText style={styles.title}>Episodes</ThemedText></View>
        <LoadingSpinner message="Tuning interdimensional cable..." />
      </View>
    );
  }

  return (
    <View style={[styles.full, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <SectionList
        sections={grouped}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.hdr}>
            <ThemedText style={styles.title}>Episodes</ThemedText>
            <ThemedText style={[styles.sub, { color: colors.subtle }]}>
              {episodes.length} episodes across {grouped.length} seasons
            </ThemedText>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.secHdr}>
            <ThemedText style={[styles.secTitle, { color: Colors.portal.green }]}>{section.title}</ThemedText>
            <View style={[styles.secLine, { backgroundColor: Colors.portal.green }]} />
          </View>
        )}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={[styles.badge, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.code, { color: Colors.portal.green }]}>{item.episode}</ThemedText>
            </View>
            <View style={styles.info}>
              <ThemedText style={styles.epName} numberOfLines={2}>{item.name}</ThemedText>
              <View style={styles.meta}>
                <ThemedText style={[styles.metaTxt, { color: colors.subtle }]}>📅 {item.air_date}</ThemedText>
                <ThemedText style={[styles.metaTxt, { color: colors.subtle }]}>👥 {item.characters.length}</ThemedText>
              </View>
            </View>
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAllEpisodes(); }} tintColor={Colors.portal.green} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  hdr: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, gap: 4 },
  title: { fontSize: 32, fontWeight: '800' },
  sub: { fontSize: 14 },
  list: { paddingHorizontal: 16 },
  secHdr: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 20, paddingBottom: 12 },
  secTitle: { fontSize: 18, fontWeight: '700' },
  secLine: { flex: 1, height: 1, opacity: 0.3 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10, gap: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  badge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  code: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  info: { flex: 1, gap: 6 },
  epName: { fontSize: 16, fontWeight: '600' },
  meta: { flexDirection: 'row', gap: 16 },
  metaTxt: { fontSize: 12 },
});
