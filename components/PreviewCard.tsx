import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { GlassCard } from './GlassCard';
import { UnifiedMediaData } from '../services/mediaFetcher';
import { Download, CheckCircle, Image as ImageIcon } from 'lucide-react-native';

interface PreviewCardProps {
  data: UnifiedMediaData;
  onDownload: () => void;
  isDownloading: boolean;
  isDownloaded: boolean;
}

export const PreviewCard: React.FC<PreviewCardProps> = ({ 
  data, 
  onDownload, 
  isDownloading,
  isDownloaded 
}) => {
  const isImage = data.type === 'image';
  const isAudio = data.type === 'audio';
  const isVideo = data.type === 'video';
  const imageCount = data.imageUrls?.length || 0;

  const player = useVideoPlayer(data.downloadUrl || '', player => {
    player.loop = true;
    player.play();
  });

  const getPlatformColor = () => {
    switch (data.platform) {
      case 'tiktok': return '#ff0050';
      case 'instagram': return '#E1306C';
      case 'snapchat': return '#FFFC00';
      default: return '#fff';
    }
  };

  return (
    <GlassCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.mediaContainer}>
          {isVideo && data.downloadUrl ? (
            <VideoView 
              style={styles.thumbnail} 
              player={player} 
              allowsFullscreen 
              allowsPictureInPicture 
            />
          ) : (
            <Image source={{ uri: data.thumbnail }} style={styles.thumbnail} />
          )}
        </View>
        <View style={styles.info}>
          <Text style={[styles.platform, { color: getPlatformColor() }]}>
            {data.platform.toUpperCase()}
          </Text>
          <Text style={styles.title} numberOfLines={2}>{data.title || 'No Title'}</Text>
          {data.authorName && (
            <Text style={styles.author}>by @{data.authorName}</Text>
          )}
          {isImage && (
            <Text style={styles.mediaType}>{imageCount} Image{imageCount !== 1 ? 's' : ''}</Text>
          )}
          {isAudio && (
            <Text style={styles.mediaType}>MP3 Audio</Text>
          )}
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.downloadButton, isDownloaded && styles.successButton]} 
        onPress={onDownload}
        disabled={isDownloading || isDownloaded}
      >
        {isDownloading ? (
          <ActivityIndicator color="#fff" />
        ) : isDownloaded ? (
          <>
            <CheckCircle color="#fff" size={20} />
            <Text style={styles.buttonText}>Saved to Gallery</Text>
          </>
        ) : (
          <>
            {isImage ? <ImageIcon color="#fff" size={20} /> : <Download color="#fff" size={20} />}
            <Text style={styles.buttonText}>
              {isImage ? `Download ${imageCount} Image${imageCount !== 1 ? 's' : ''}` : isAudio ? 'Download MP3' : 'Download No Watermark'}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  mediaContainer: {
    width: 100,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  platform: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  author: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 4,
  },
  mediaType: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  downloadButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  successButton: {
    backgroundColor: '#4CD964',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
