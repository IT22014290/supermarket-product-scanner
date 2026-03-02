import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const LANGUAGES = [
  { code: 'en', flag: '🇬🇧', labelKey: 'english' },
  { code: 'si', flag: '🇱🇰', labelKey: 'sinhala' },
  { code: 'ta', flag: '🇱🇰', labelKey: 'tamil' },
];

export default function SettingsScreen() {
  const { t, language, apiKey, saveLanguage, saveApiKey } = useApp();
  const [tempKey, setTempKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  // Keep tempKey in sync if apiKey loaded async
  useEffect(() => {
    setTempKey(apiKey);
  }, [apiKey]);

  const handleSaveKey = async () => {
    if (!tempKey.trim()) {
      Alert.alert(t.error, t.api_key_required);
      return;
    }
    await saveApiKey(tempKey.trim());
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2500);
    Alert.alert('', t.settings_saved, [{ text: t.ok }]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t.settings_title}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.language}</Text>
          <Text style={styles.sectionSub}>{t.select_language}</Text>

          {LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langRow, isSelected && styles.langRowActive]}
                onPress={() => saveLanguage(lang.code)}
                activeOpacity={0.7}
              >
                <Text style={styles.langFlag}>{lang.flag}</Text>
                <Text style={[styles.langLabel, isSelected && styles.langLabelActive]}>
                  {t[lang.labelKey]}
                </Text>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={22} color="#1a7c4a" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* API Key Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.api_key}</Text>
          <Text style={styles.sectionSub}>{t.api_key_help}</Text>

          {/* Input */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={tempKey}
              onChangeText={setTempKey}
              placeholder={t.enter_api_key}
              placeholderTextColor="#bbb"
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowKey(!showKey)}>
              <Ionicons
                name={showKey ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="#777"
              />
            </TouchableOpacity>
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[styles.saveBtn, keySaved && styles.saveBtnDone]}
            onPress={handleSaveKey}
          >
            <Ionicons name={keySaved ? 'checkmark' : 'save-outline'} size={20} color="#fff" />
            <Text style={styles.saveBtnText}>
              {keySaved ? t.settings_saved : t.save_settings}
            </Text>
          </TouchableOpacity>

          {/* Link */}
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL('https://aistudio.google.com/apikey')}
          >
            <Ionicons name="open-outline" size={15} color="#1a7c4a" />
            <Text style={styles.linkText}>Open aistudio.google.com</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.about}</Text>
          <View style={styles.aboutCard}>
            <View style={styles.aboutRow}>
              <Ionicons name="leaf" size={20} color="#1a7c4a" />
              <Text style={styles.aboutText}>SuperMarket Scanner LK</Text>
            </View>
            <View style={styles.aboutRow}>
              <Ionicons name="code-slash-outline" size={20} color="#1a7c4a" />
              <Text style={styles.aboutText}>{t.version} 1.0.0</Text>
            </View>
            <View style={styles.aboutRow}>
              <Ionicons name="flag-outline" size={20} color="#1a7c4a" />
              <Text style={styles.aboutText}>{t.made_for} 🇱🇰</Text>
            </View>
            <Text style={styles.aboutDesc}>
              Scan products in Sri Lankan supermarkets and get instant details in Sinhala, Tamil, or English using Claude AI.
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f0',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#222',
  },
  scrollContent: {
    padding: 14,
    gap: 14,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },
  sectionSub: {
    fontSize: 13,
    color: '#888',
    marginTop: -6,
  },
  // Language rows
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#eee',
    backgroundColor: '#fafafa',
    gap: 12,
  },
  langRowActive: {
    borderColor: '#1a7c4a',
    backgroundColor: '#e8f5e9',
  },
  langFlag: {
    fontSize: 26,
  },
  langLabel: {
    flex: 1,
    fontSize: 15,
    color: '#555',
    fontWeight: '500',
  },
  langLabelActive: {
    color: '#1a7c4a',
    fontWeight: '700',
  },
  // API Key
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ddd',
    borderRadius: 11,
    backgroundColor: '#fafafa',
    paddingRight: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: '#333',
  },
  eyeBtn: { padding: 4 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a7c4a',
    paddingVertical: 14,
    borderRadius: 11,
    gap: 8,
  },
  saveBtnDone: {
    backgroundColor: '#4CAF50',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  linkText: {
    color: '#1a7c4a',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  // About
  aboutCard: {
    gap: 12,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aboutText: {
    fontSize: 15,
    color: '#333',
  },
  aboutDesc: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
    marginTop: 4,
  },
});
