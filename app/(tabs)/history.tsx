import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useWindowDimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Trash2, Download, Trash } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { getHistory, clearHistory, saveToHistory } from '../../services/history';
import { downloadMedia } from '../../services/downloader';
import { UnifiedMediaData } from '../../services/mediaFetcher';
import { GlassCard } from '../../components/GlassCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HistoryScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const numColumns = width > 768 ? 2 : 1;
  const [history, setHistory] = useState<UnifiedMediaData[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  const handleClearAll = () => {
    Alert.alert('Clear History', 'Are you sure you want to clear all history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  const handleRedownload = async (item: UnifiedMediaData) => {
    await downloadMedia(item, `PandaSaver_${item.id}`);
  };

  const handleDeleteItem = async (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    await AsyncStorage.setItem('@pandasaver_history', JSON.stringify(newHistory));
  };

  const platformColor = (platform: string) => {
    if (platform === 'tiktok') return '#ff0050';
    if (platform === 'instagram') return '#E1306C';
    if (platform === 'snapchat') return '#FFFC00';
    return '#888';
  };

  const renderItem = ({ item }: { item: UnifiedMediaData }) => (
    <GlassCard style={styles.historyItem}>
      <Image
        source={{ uri: item.thumbnail }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.itemInfo}>
        <View style={styles.platformBadge}>
          <View style={[styles.platformDot, { backgroundColor: platformColor(item.platform) }]} />
          <Text style={[styles.platform, { color: platformColor(item.platform) }]}>
            {item.platform.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {item.title || 'No Title'}
        </Text>
        {item.authorName && (
          <Text style={styles.author}>@{item.authorName}</Text>
        )}
      </View>
      <View style={styles.actionGroup}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleRedownload(item)}
        >
          <Download color="#007AFF" size={20} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleDeleteItem(item.id)}
        >
          <Trash color="#ff4444" size={20} />
        </TouchableOpacity>
      </View>
    </GlassCard>
  );

  return (
    <LinearGradient colors={['#0F2027', '#203A43', '#2C5364']} style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View style={styles.header}>
          <Text style={styles.heading}>History</Text>
          {history.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
              <Trash2 color="#ff4444" size={20} />
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🐼</Text>
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptySubtitle}>
              Videos you fetch will appear here
            </Text>
          </View>
        ) : (
          <FlatList
            key={numColumns}
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
          />
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearText: {
    color: '#ff4444',
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 12,
  },
  columnWrapper: {
    gap: 12,
  },
  historyItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 4,
  },
  thumbnail: {
    width: 60,
    height: 84,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  platformDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  platform: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  author: {
    color: '#aaa',
    fontSize: 13,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 15,
    textAlign: 'center',
  },
});
