import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Settings } from 'lucide-react-native';

export default function SettingsScreen() {
  const { width } = useWindowDimensions();
  return (
    <View style={styles.container}>
      <View style={[styles.content, { maxWidth: width > 768 ? 600 : '100%' }]}>
        <Settings size={64} color="#007AFF" />
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>App configuration and preferences.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F2027',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
});
