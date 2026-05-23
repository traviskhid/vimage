import AsyncStorage from '@react-native-async-storage/async-storage';
import { UnifiedMediaData } from './mediaFetcher';

const HISTORY_KEY = '@pandasaver_history';

export const saveToHistory = async (data: UnifiedMediaData) => {
  try {
    const existingHistory = await getHistory();
    // Prevent duplicates
    const filteredHistory = existingHistory.filter(item => item.id !== data.id);
    const newHistory = [data, ...filteredHistory].slice(0, 20); // Keep last 20 items
    
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (error) {
    console.error('Error saving history:', error);
  }
};

export const getHistory = async (): Promise<UnifiedMediaData[]> => {
  try {
    const json = await AsyncStorage.getItem(HISTORY_KEY);
    return json ? JSON.parse(json) : [];
  } catch (error) {
    console.error('Error fetching history:', error);
    return [];
  }
};

export const clearHistory = async () => {
  await AsyncStorage.removeItem(HISTORY_KEY);
};
