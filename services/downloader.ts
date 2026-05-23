import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { Alert, Platform } from 'react-native';
import { UnifiedMediaData } from './mediaFetcher';

/**
 * Downloads a video or image carousel and saves it to the device's gallery
 * @param mediaData The unified media data containing URLs
 * @param baseFileName Desired base name for the file(s)
 */
export const downloadMedia = async (mediaData: UnifiedMediaData, baseFileName: string) => {
  try {
    const isImage = mediaData.type === 'image';
    const urls = isImage && mediaData.imageUrls ? mediaData.imageUrls : [mediaData.downloadUrl!];
    const extension = isImage ? '.jpg' : '.mp4';

    if (Platform.OS === 'web') {
      try {
        console.log(`Downloading ${urls.length} files on web...`);
        for (let i = 0; i < urls.length; i++) {
          const url = urls[i];
          const fileName = urls.length > 1 ? `${baseFileName}_${i + 1}${extension}` : `${baseFileName}${extension}`;
          
          try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
          } catch (err) {
            console.warn(`Fetch failed for ${url}, falling back to direct link`, err);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          
          // Add a small delay between downloads to prevent browsers from blocking multiple popups
          if (urls.length > 1 && i < urls.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
        return true;
      } catch (err) {
        console.error('Web download error:', err);
        return false;
      }
    }

    // Mobile: 1. Request permissions
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your gallery to save files.');
      return false;
    }

    console.log(`Downloading ${urls.length} files...`);
    
    // Download and save each file
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      const fileName = urls.length > 1 ? `${baseFileName}_${i + 1}${extension}` : `${baseFileName}${extension}`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        fileUri,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          console.log(`Download progress (${i+1}/${urls.length}): ${Math.round(progress * 100)}%`);
        }
      );

      const result = await downloadResumable.downloadAsync();
      
      if (!result) {
        throw new Error(`Download failed for item ${i + 1}`);
      }

      // Save to Gallery
      const asset = await MediaLibrary.createAssetAsync(result.uri);
      await MediaLibrary.createAlbumAsync('PandaSaver', asset, false);
    }

    Alert.alert('Success', `Saved ${urls.length} file(s) to your gallery!`);
    return true;
  } catch (error) {
    console.error('Download Error:', error);
    Alert.alert('Error', 'Failed to download and save files.');
    return false;
  }
};
