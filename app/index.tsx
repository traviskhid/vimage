import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Lock, Plus, Pencil, User, Skull, Smile } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Responsive dimensions handled inside the component

const profiles = [
  { id: '1', name: 'Travis.Calm...', type: 'user', icon: User, color: ['#4FACFE', '#00F2FE'], locked: false },
  { id: '2', name: 'Manuel21', type: 'skull', icon: Skull, color: ['#434343', '#000000'], locked: true },
  { id: '3', name: 'Kids', type: 'kids', icon: Smile, color: ['#FAD961', '#F76B1C'], locked: false },
  { id: '4', name: 'Vanpee🌸', type: 'user', icon: User, color: ['#FF9A9E', '#FECFEF'], locked: true },
];

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const handleProfileSelect = (profileId: string) => {
    // In the future, we can set the selected role in global state here
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        
        {/* Featured Content Hero Section */}
        <View style={[styles.heroSection, { width, height: height * 0.55 }]}>
          <LinearGradient
            colors={['#1a1a2e', '#16213e', '#0F2027']}
            style={styles.heroGradient}
          />
          <View style={styles.heroContent}>
            <Text style={styles.heroBrand}>PANDASAVER</Text>
            <Text style={styles.heroTitle}>DOWNLOADER</Text>
            <Text style={styles.heroSubtitle}>Access your unlimited downloads now</Text>
          </View>
          {/* Bottom fade for the hero image transitioning into the profiles */}
          <LinearGradient
            colors={['transparent', 'rgba(15, 32, 39, 0.8)', '#0F2027']}
            style={styles.heroFade}
          />
        </View>

        {/* Profile Selection Section */}
        <View style={styles.profilesSection}>
          <Text style={styles.headerTitle}>Choose Your Profile</Text>

          <View style={[styles.grid, { maxWidth: width > 768 ? 600 : 400 }]}>
            {profiles.map((profile) => (
              <TouchableOpacity
                key={profile.id}
                style={styles.profileItem}
                onPress={() => handleProfileSelect(profile.id)}
                activeOpacity={0.8}
              >
                <View style={styles.avatarContainer}>
                  <LinearGradient
                    colors={profile.color as [string, string]}
                    style={styles.avatarGradient}
                  >
                    <profile.icon color="#FFF" size={40} />
                  </LinearGradient>
                  {profile.locked && (
                    <View style={styles.lockBadge}>
                      <Lock color="#333" size={12} strokeWidth={3} />
                    </View>
                  )}
                </View>
                <Text style={styles.profileName} numberOfLines={1}>
                  {profile.name}
                </Text>
              </TouchableOpacity>
            ))}

            {/* Add Profile Button */}
            <TouchableOpacity style={styles.profileItem} activeOpacity={0.7}>
              <View style={[styles.avatarContainer, styles.actionAvatar]}>
                <Plus color="#FFF" size={40} strokeWidth={1.5} />
              </View>
              <Text style={styles.profileName}>Add</Text>
            </TouchableOpacity>

            {/* Edit Profiles Button */}
            <TouchableOpacity style={styles.profileItem} activeOpacity={0.7}>
              <View style={[styles.avatarContainer, styles.actionAvatar]}>
                <Pencil color="#FFF" size={32} strokeWidth={1.5} />
              </View>
              <Text style={styles.profileName}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F2027',
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    position: 'relative',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    alignItems: 'center',
    marginBottom: 40,
    zIndex: 2,
  },
  heroBrand: {
    color: '#007AFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 4,
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 2,
  },
  heroSubtitle: {
    color: '#CCC',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  profilesSection: {
    flex: 1,
    paddingTop: 20,
    paddingBottom: 50,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 20,
    // Max width controlled dynamically inline
  },
  profileItem: {
    alignItems: 'center',
    width: 90,
    marginBottom: 10,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 8,
    position: 'relative',
  },
  avatarGradient: {
    flex: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  actionAvatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  lockBadge: {
    position: 'absolute',
    bottom: -4,
    alignSelf: 'center',
    backgroundColor: '#FFF',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4,
  },
  profileName: {
    color: '#AAA',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
});
