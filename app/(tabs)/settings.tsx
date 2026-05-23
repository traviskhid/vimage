import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Settings } from 'lucide-react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Settings size={64} color="#007AFF" />
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>App configuration and preferences.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F2027',
    alignItems: 'center',
    justifyContent: 'center',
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
