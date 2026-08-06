import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert,
  AppState,
  AppStateStatus,
  useWindowDimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, ClipboardCopy, X, Music, Video } from 'lucide-react-native';
import { GlassCard } from '../../components/GlassCard';
import { PreviewCard } from '../../components/PreviewCard';
import { fetchMediaInfo, UnifiedMediaData } from '../../services/mediaFetcher';
import { downloadMedia } from '../../services/downloader';
import { saveToHistory } from '../../services/history';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [mediaData, setMediaData] = useState<UnifiedMediaData | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [isAudioOnly, setIsAudioOnly] = useState(false);

  const handlePaste = async () => {
    const content = await Clipboard.getStringAsync();
    if (content) {
      setUrl(content);
    }
  };

  useEffect(() => {
    const checkClipboardForUrl = async () => {
      try {
        const hasString = await Clipboard.hasStringAsync();
        if (hasString) {
          const content = await Clipboard.getStringAsync();
          // Check if it's a valid supported URL and we don't already have it
          if (content && content !== url) {
            const isSupported = content.includes('tiktok.com') || 
                                content.includes('instagram.com') || 
                                content.includes('snapchat.com');
            if (isSupported) {
              setUrl(content);
            }
          }
        }
      } catch (e) {
        // Ignore clipboard errors
      }
    };

    // Check on mount
    checkClipboardForUrl();

    // Check when app comes to foreground
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        checkClipboardForUrl();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [url]);

  const handleFetch = async () => {
    if (!url) {
      Alert.alert('Error', 'Please paste a TikTok or Instagram link.');
      return;
    }

    setLoading(true);
    setMediaData(null);
    setDownloaded(false);

    try {
      const data = await fetchMediaInfo(url, isAudioOnly);
      setMediaData(data);
      // Save to history automatically on fetch
      await saveToHistory(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!mediaData) return;

    setDownloading(true);
    try {
      const success = await downloadMedia(mediaData, `PandaSaver_${mediaData.id}`);
      if (success) {
        setDownloaded(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <LinearGradient colors={['#0F2027', '#203A43', '#2C5364']} style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 20) }]}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={[styles.maxWidthContainer, { maxWidth: width > 768 ? 600 : '100%' }]}>
              <View style={styles.header}>
                <Text style={styles.logo}>PandaSaver</Text>
              <Text style={styles.subtitle}>Download videos without watermarks</Text>
            </View>

            <GlassCard style={styles.inputCard}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Paste TikTok, Instagram, or Snapchat link..."
                  placeholderTextColor="#888"
                  value={url}
                  onChangeText={setUrl}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {url.length > 0 && (
                  <TouchableOpacity onPress={() => setUrl('')} style={styles.iconButton}>
                    <X color="#888" size={20} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handlePaste} style={styles.iconButton}>
                  <ClipboardCopy color="#007AFF" size={20} />
                </TouchableOpacity>
              </View>

              <View style={styles.toggleContainer}>
                <TouchableOpacity 
                  style={[styles.toggleButton, !isAudioOnly && styles.toggleButtonActive]} 
                  onPress={() => setIsAudioOnly(false)}
                >
                  <Video color={!isAudioOnly ? '#fff' : '#888'} size={18} />
                  <Text style={[styles.toggleText, !isAudioOnly && styles.toggleTextActive]}>Video</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.toggleButton, isAudioOnly && styles.toggleButtonActive]} 
                  onPress={() => setIsAudioOnly(true)}
                >
                  <Music color={isAudioOnly ? '#fff' : '#888'} size={18} />
                  <Text style={[styles.toggleText, isAudioOnly && styles.toggleTextActive]}>Audio Only</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={styles.fetchButton} 
                onPress={handleFetch}
                disabled={loading}
              >
                <Search color="#fff" size={20} />
                <Text style={styles.fetchButtonText}>
                  {loading ? 'Fetching...' : 'Fetch Video'}
                </Text>
              </TouchableOpacity>
            </GlassCard>

            {mediaData && (
              <PreviewCard 
                data={mediaData} 
                onDownload={handleDownload}
                isDownloading={downloading}
                isDownloaded={downloaded}
              />
            )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
  },
  maxWidthContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    marginTop: 8,
  },
  inputCard: {
    width: '100%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 16,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 56,
    color: '#fff',
    fontSize: 16,
  },
  iconButton: {
    padding: 8,
  },
  fetchButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fetchButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    marginBottom: 16,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  toggleButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  toggleText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#fff',
  },
});
