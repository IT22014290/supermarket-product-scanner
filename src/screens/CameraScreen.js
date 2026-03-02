import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { analyzeProduct } from '../services/aiService';
import { generateId } from '../services/storageService';

const { width } = Dimensions.get('window');
const FRAME_SIZE = width * 0.72;

export default function CameraScreen({ navigation }) {
  const { t, apiKey, language } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [scanning, setScanning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const cameraRef = useRef(null);
  const scanningRef = useRef(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;

  const startPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(borderAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
        Animated.timing(borderAnim, { toValue: 0, duration: 800, useNativeDriver: false }),
      ])
    ).start();
  }, [pulseAnim, borderAnim]);

  const stopPulse = useCallback(() => {
    pulseAnim.stopAnimation();
    borderAnim.stopAnimation();
    pulseAnim.setValue(1);
    borderAnim.setValue(0);
  }, [pulseAnim, borderAnim]);

  const captureAndAnalyze = useCallback(async () => {
    if (scanningRef.current) return;
    if (!cameraRef.current) return;

    if (!apiKey || apiKey.trim() === '') {
      setStatusMsg('⚠ No API key — go to Settings');
      return;
    }

    try {
      scanningRef.current = true;
      setScanning(true);
      setStatusMsg(t.scanning);
      stopPulse();

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        base64: false,
        exif: false,
      });

      const productData = await analyzeProduct(photo.uri, apiKey.trim(), language);

      const product = {
        id: generateId(),
        imageUri: photo.uri,
        data: productData,
        scannedAt: new Date().toISOString(),
        language,
      };

      if (productData.detected) {
        navigation.navigate('ProductDetail', { product });
      } else {
        setStatusMsg('No product found — try again');
        startPulse();
      }
    } catch (error) {
      console.error('Scan error:', error);
      const msg = error.message || '';
      if (msg.includes('401') || msg.includes('403') || msg.includes('API_KEY_INVALID') || msg.includes('authentication') || msg.includes('invalid x-api-key')) {
        setStatusMsg('⚠ Invalid API key — check Settings');
      } else if (msg.includes('network') || msg.includes('fetch') || msg.includes('Failed to fetch')) {
        setStatusMsg('⚠ No internet connection');
      } else {
        setStatusMsg('Scan failed — try again');
      }
      startPulse();
    } finally {
      scanningRef.current = false;
      setScanning(false);
    }
  }, [apiKey, language, t, navigation, startPulse, stopPulse]);

  // Start pulse animation on mount
  useEffect(() => {
    startPulse();
    return () => stopPulse();
  }, [startPulse, stopPulse]);

  // Reset state when coming back from ProductDetail
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      scanningRef.current = false;
      setScanning(false);
      setStatusMsg('');
      stopPulse();
      startPulse();
    });
    return unsubscribe;
  }, [navigation, startPulse, stopPulse]);

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#2ecc71', '#00ff88'],
  });

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1a7c4a" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionScreen}>
        <Ionicons name="camera-outline" size={72} color="#1a7c4a" />
        <Text style={styles.permissionTitle}>Camera Access Needed</Text>
        <Text style={styles.permissionText}>{t.camera_permission_denied}</Text>
        <TouchableOpacity style={styles.grantButton} onPress={requestPermission}>
          <Text style={styles.grantButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>

        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.topTitle}>{t.camera_title}</Text>
          <TouchableOpacity onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))} style={styles.flipBtn}>
            <Ionicons name="camera-reverse-outline" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* Middle: side overlays + animated frame */}
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />

          <Animated.View style={[styles.frameWrapper, { transform: [{ scale: pulseAnim }] }]}>
            <Animated.View style={[styles.corner, styles.tl, { borderColor }]} />
            <Animated.View style={[styles.corner, styles.tr, { borderColor }]} />
            <Animated.View style={[styles.corner, styles.bl, { borderColor }]} />
            <Animated.View style={[styles.corner, styles.br, { borderColor }]} />

            {scanning && (
              <View style={styles.scanLineContainer}>
                <ActivityIndicator size="large" color="#2ecc71" />
              </View>
            )}
          </Animated.View>

          <View style={styles.sideOverlay} />
        </View>

        {/* Status row */}
        <View style={styles.statusRow}>
          {scanning ? (
            <View style={styles.statusBox}>
              <ActivityIndicator size="small" color="#2ecc71" style={{ marginRight: 8 }} />
              <Text style={styles.statusText}>{t.scanning}</Text>
            </View>
          ) : (
            <View style={styles.statusBox}>
              <Text style={styles.statusText}>
                {statusMsg || 'Point camera at a product and tap Scan'}
              </Text>
            </View>
          )}
        </View>

        {/* Bottom controls */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.manualBtn, scanning && styles.manualBtnDisabled]}
            onPress={captureAndAnalyze}
            disabled={scanning}
            activeOpacity={0.7}
          >
            <Ionicons name="scan-outline" size={22} color={scanning ? '#666' : '#fff'} />
            <Text style={[styles.manualBtnText, scanning && { color: '#666' }]}>
              Scan Now
            </Text>
          </TouchableOpacity>
        </View>

      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  camera: { flex: 1 },

  permissionScreen: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: 32, backgroundColor: '#f9f9f9',
  },
  permissionTitle: { fontSize: 22, fontWeight: '700', color: '#1a7c4a', marginTop: 20, marginBottom: 10 },
  permissionText: { fontSize: 15, color: '#555', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  grantButton: { backgroundColor: '#1a7c4a', paddingHorizontal: 36, paddingVertical: 14, borderRadius: 14 },
  grantButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  topTitle: { color: '#fff', fontSize: 19, fontWeight: '700' },
  flipBtn: { padding: 6 },

  middleRow: { flexDirection: 'row', alignItems: 'center' },
  sideOverlay: { flex: 1, height: FRAME_SIZE, backgroundColor: 'rgba(0,0,0,0.55)' },

  frameWrapper: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: { position: 'absolute', width: 36, height: 36, borderWidth: 3.5 },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },

  scanLineContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusRow: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  statusBox: { flexDirection: 'row', alignItems: 'center' },
  statusText: { color: 'rgba(255,255,255,0.92)', fontSize: 14, textAlign: 'center' },

  bottomBar: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  manualBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1a7c4a',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 30,
  },
  manualBtnDisabled: { backgroundColor: 'rgba(255,255,255,0.1)' },
  manualBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
