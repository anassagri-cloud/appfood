import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const languages = [
  { id: 'ar', name: 'العربية', nameEn: 'Arabic' },
  { id: 'en', name: 'English', nameEn: 'English' },
];

export default function LanguageScreen() {
  const [selectedLanguage, setSelectedLanguage] = useState('ar');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>اللغة</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.id}
            style={styles.languageItem}
            onPress={() => setSelectedLanguage(lang.id)}
          >
            <Text style={styles.languageName}>{lang.name}</Text>
            {selectedLanguage === lang.id && (
              <Ionicons name="checkmark-circle" size={24} color="#22C55E" />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  content: { padding: 20 },
  languageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
  },
  languageName: { fontSize: 16, fontWeight: '600', color: '#1E293B' },
});
