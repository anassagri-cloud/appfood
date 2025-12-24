import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>حول التطبيق</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🍽️</Text>
          <Text style={styles.appName}>تطبيق الوجبات الصحية</Text>
          <Text style={styles.version}>الإصدار 1.0.0</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>عن التطبيق</Text>
          <Text style={styles.infoText}>
            تطبيق متخصص في تقديم الوجبات الصحية والمتوازنة مع خدمة توصيل سريعة وموثوقة.
          </Text>
        </View>

        <View style={styles.linksContainer}>
          <TouchableOpacity style={styles.linkItem}>
            <Ionicons name="document-text" size={20} color="#3B82F6" />
            <Text style={styles.linkText}>سياسة الخصوصية</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkItem}>
            <Ionicons name="shield-checkmark" size={20} color="#22C55E" />
            <Text style={styles.linkText}>شروط الاستخدام</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkItem}>
            <Ionicons name="globe" size={20} color="#8B5CF6" />
            <Text style={styles.linkText}>الموقع الإلكتروني</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.copyright}>© 2024 جميع الحقوق محفوظة</Text>
      </ScrollView>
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
  content: { flex: 1, padding: 20 },
  logoContainer: { alignItems: 'center', paddingVertical: 40 },
  logo: { fontSize: 80, marginBottom: 16 },
  appName: { fontSize: 24, fontWeight: 'bold', color: '#1E293B', marginBottom: 8 },
  version: { fontSize: 14, color: '#64748B' },
  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', marginBottom: 12 },
  infoText: { fontSize: 15, color: '#64748B', lineHeight: 24 },
  linksContainer: { marginBottom: 20 },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  linkText: { fontSize: 15, fontWeight: '600', color: '#1E293B', marginLeft: 12 },
  copyright: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 20 },
});
