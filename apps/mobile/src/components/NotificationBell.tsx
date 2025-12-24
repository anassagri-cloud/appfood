/**
 * 🔔 Notification Bell Component
 * أيقونة الجرس مع العدّاد في الـ Header
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useNotifications } from '../contexts/NotificationContext';
import { Ionicons } from '@expo/vector-icons';

export const NotificationBell: React.FC = () => {
  const router = useRouter();
  const { unreadCount } = useNotifications();

  // Animation للجرس عند وجود تنبيهات جديدة
  const bellAnimation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (unreadCount > 0) {
      // تحريك الجرس
      Animated.sequence([
        Animated.timing(bellAnimation, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [unreadCount]);

  const bellRotate = bellAnimation.interpolate({
    inputRange: [-10, 10],
    outputRange: ['-10deg', '10deg'],
  });

  const handlePress = () => {
    router.push('/notifications');
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.container}
      accessibilityLabel={`التنبيهات. ${unreadCount} غير مقروءة`}
      accessibilityRole="button"
    >
      <Animated.View style={{ transform: [{ rotate: bellRotate }] }}>
        <Ionicons
          name={unreadCount > 0 ? 'notifications' : 'notifications-outline'}
          size={24}
          color={unreadCount > 0 ? '#3b82f6' : '#6b7280'}
        />
      </Animated.View>
      
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    padding: 8,
    marginRight: 8,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
