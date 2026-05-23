import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Text, Dimensions, Easing } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

const NUM_LINES = 40;
const lines = Array.from({ length: NUM_LINES }).map((_, i) => ({
  color: i % 3 === 0 ? '#007AFF' : i % 3 === 1 ? '#00C6FF' : '#0F2027',
  width: Math.random() * 8 + 2,
  left: (i - NUM_LINES / 2) * 10,
}));

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  
  const textScale = useRef(new Animated.Value(0.9)).current;
  
  // The 'P' is visible immediately. "ANDASAVER" fades in later.
  const restOfWordOpacity = useRef(new Animated.Value(0)).current;
  
  // Translates the container so that 'P' is perfectly centered initially.
  // When spelling out the rest of the word, this translates to 0 to center the whole word.
  // 125px is approximately half the width of "ANDASAVER" at font size 42.
  const wordTranslateX = useRef(new Animated.Value(125)).current;

  // The entire text container fades out for the ribbon explosion
  const wordContainerOpacity = useRef(new Animated.Value(1)).current;

  // Ribbon animations
  const ribbonOpacity = useRef(new Animated.Value(0)).current;
  const ribbonScaleY = useRef(new Animated.Value(0)).current;
  const ribbonScaleZ = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // PHASE 1: Initial P slow cinematic zoom (0s - 5s, covers spelling phase too)
    Animated.timing(textScale, {
      toValue: 1.15,
      duration: 5000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    // PHASE 2: Spell out "PANDASAVER" (Triggers at exactly 3.0s)
    setTimeout(() => {
      Animated.parallel([
        // The 'P' slides left to make room
        Animated.timing(wordTranslateX, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
        // "ANDASAVER" fades in simultaneously
        Animated.timing(restOfWordOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      ]).start();
    }, 3000);

    // PHASE 3: Ribbon Explosion (Triggers at 5.0s, leaving 5s for the finale)
    setTimeout(() => {
      // Fade text out, ribbons in
      Animated.parallel([
        Animated.timing(wordContainerOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(ribbonOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Ribbons stretch infinitely tall
      Animated.timing(ribbonScaleY, {
        toValue: 100,
        duration: 1500,
        easing: Easing.in(Easing.exp),
        useNativeDriver: true,
      }).start();

      // Ribbons zoom past the camera aggressively
      Animated.timing(ribbonScaleZ, {
        toValue: 80,
        duration: 4500, // Fills the remaining time perfectly up to 9.5s
        delay: 300,
        easing: Easing.in(Easing.exp),
        useNativeDriver: true,
      }).start();

    }, 5000); 

    // PHASE 4: Exit (Triggers at 9.5s for a clean 10.0s finish)
    setTimeout(() => {
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 9500);

  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      <StatusBar style="light" hidden={true} />
      
      {/* TEXT LAYER */}
      <Animated.View
        style={[
          styles.textContainer,
          {
            opacity: wordContainerOpacity,
            transform: [
              { scale: textScale },
              { translateX: wordTranslateX }
            ],
          }
        ]}
      >
        <Text style={styles.logoP}>P</Text>
        <Animated.Text style={[styles.logoRest, { opacity: restOfWordOpacity }]}>
          ANDASAVER
        </Animated.Text>
      </Animated.View>

      {/* RIBBON LAYER */}
      <Animated.View
        style={[
          styles.ribbonContainer,
          {
            opacity: ribbonOpacity,
            transform: [{ scale: ribbonScaleZ }]
          }
        ]}
      >
        {lines.map((line, index) => (
          <Animated.View
            key={index}
            style={[
              styles.ribbonLine,
              {
                backgroundColor: line.color,
                width: line.width,
                left: line.left,
                transform: [{ scaleY: ribbonScaleY }]
              }
            ]}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F2027', // The main project app background color
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    overflow: 'hidden',
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  logoP: {
    fontSize: 48, 
    fontWeight: '900',
    color: '#007AFF', // App's main accent color
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 122, 255, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 15,
    marginRight: 0,
  },
  logoRest: {
    fontSize: 48,
    fontWeight: '900',
    color: '#007AFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 122, 255, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 15,
  },
  ribbonContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: 2,
    height: 2,
  },
  ribbonLine: {
    position: 'absolute',
    height: 20,
    borderRadius: 2,
    shadowColor: '#00C6FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  }
});
