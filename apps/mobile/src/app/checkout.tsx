import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const cartItems = [
  {
    id: '1',
    name: 'سلطة الكينوا الصحية',
    price: 45,
    quantity: 2,
    image: '🥗',
  },
  {
    id: '2',
    name: 'عصير الأخضر المتنوع',
    price: 20,
    quantity: 1,
    image: '🥤',
  },
];

const deliveryAddresses = [
  {
    id: '1',
    title: 'المنزل',
    address: 'الرياض، حي النخيل، شارع الملك فهد، مبنى 123',
    isDefault: true,
  },
  {
    id: '2',
    title: 'العمل',
    address: 'الرياض، حي العليا، شارع التحلية، مبنى 456',
    isDefault: false,
  },
];

const paymentMethods = [
  {
    id: '1',
    type: 'card',
    title: 'بطاقة ائتمان',
    number: '**** **** **** 1234',
    expiry: '12/25',
    isDefault: true,
  },
  {
    id: '2',
    type: 'apple',
    title: 'Apple Pay',
    isDefault: false,
  },
];

export default function CheckoutScreen() {
  const [selectedAddress, setSelectedAddress] = useState('1');
  const [selectedPayment, setSelectedPayment] = useState('1');
  const [deliveryTime, setDeliveryTime] = useState('asap');
  const [notes, setNotes] = useState('');

  const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const deliveryFee = 15;
  const tax = subtotal * 0.15;
  const total = subtotal + deliveryFee + tax;

  const handlePlaceOrder = () => {
    Alert.alert(
      'تأكيد الطلب',
      `إجمالي الطلب: ${total} ريال\nهل تريد المتابعة؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'تأكيد الطلب', 
          onPress: () => {
            Alert.alert('تم بنجاح!', 'تم تأكيد طلبك وسيتم التوصيل قريباً');
            router.push('/(tabs)/orders');
          }
        },
      ]
    );
  };

  const renderCartItem = (item) => (
    <View key={item.id} style={styles.cartItem}>
      <Text style={styles.itemEmoji}>{item.image}</Text>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>{item.price} ريال</Text>
      </View>
      <View style={styles.quantityContainer}>
        <Text style={styles.quantityText}>x{item.quantity}</Text>
      </View>
    </View>
  );

  const renderAddress = (address) => (
    <TouchableOpacity
      key={address.id}
      style={[
        styles.addressCard,
        selectedAddress === address.id && styles.selectedAddressCard,
      ]}
      onPress={() => setSelectedAddress(address.id)}
    >
      <View style={styles.addressHeader}>
        <Text style={styles.addressTitle}>{address.title}</Text>
        {address.isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultBadgeText}>افتراضي</Text>
          </View>
        )}
      </View>
      <Text style={styles.addressText}>{address.address}</Text>
      <View style={styles.addressActions}>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>تعديل</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderPaymentMethod = (method) => (
    <TouchableOpacity
      key={method.id}
      style={[
        styles.paymentCard,
        selectedPayment === method.id && styles.selectedPaymentCard,
      ]}
      onPress={() => setSelectedPayment(method.id)}
    >
      <View style={styles.paymentInfo}>
        <View style={styles.paymentIcon}>
          {method.type === 'card' ? (
            <Ionicons name="card" size={20} color="#6B7280" />
          ) : (
            <Ionicons name="logo-apple" size={20} color="#6B7280" />
          )}
        </View>
        <View style={styles.paymentDetails}>
          <Text style={styles.paymentTitle}>{method.title}</Text>
          {method.number && (
            <Text style={styles.paymentNumber}>{method.number}</Text>
          )}
          {method.expiry && (
            <Text style={styles.paymentExpiry}>ينتهي في {method.expiry}</Text>
          )}
        </View>
      </View>
      {method.isDefault && (
        <View style={styles.defaultBadge}>
          <Text style={styles.defaultBadgeText}>افتراضي</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>الدفع</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Cart Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الوجبات المطلوبة</Text>
          {cartItems.map(renderCartItem)}
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>عنوان التوصيل</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <Ionicons name="add" size={20} color="#22C55E" />
              <Text style={styles.addButtonText}>إدارة العناوين</Text>
            </TouchableOpacity>
          </View>
          {deliveryAddresses.map(renderAddress)}
        </View>

        {/* Delivery Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>وقت التوصيل</Text>
          <View style={styles.deliveryTimeContainer}>
            <TouchableOpacity
              style={[
                styles.deliveryTimeButton,
                deliveryTime === 'asap' && styles.selectedDeliveryTimeButton,
              ]}
              onPress={() => setDeliveryTime('asap')}
            >
              <Ionicons name="flash" size={20} color={deliveryTime === 'asap' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[
                styles.deliveryTimeText,
                deliveryTime === 'asap' && styles.selectedDeliveryTimeText,
              ]}>
                أسرع وقت ممكن
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.deliveryTimeButton,
                deliveryTime === 'scheduled' && styles.selectedDeliveryTimeButton,
              ]}
              onPress={() => setDeliveryTime('scheduled')}
            >
              <Ionicons name="time" size={20} color={deliveryTime === 'scheduled' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[
                styles.deliveryTimeText,
                deliveryTime === 'scheduled' && styles.selectedDeliveryTimeText,
              ]}>
                جدولة موعد
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>طريقة الدفع</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <Ionicons name="add" size={20} color="#22C55E" />
              <Text style={styles.addButtonText}>إدارة طرق الدفع</Text>
            </TouchableOpacity>
          </View>
          {paymentMethods.map(renderPaymentMethod)}
        </View>

        {/* Order Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ملاحظات الطلب (اختياري)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="أي ملاحظات خاصة للطلب..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Order Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>ملخص الطلب</Text>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>المجموع الفرعي</Text>
            <Text style={styles.summaryValue}>{subtotal} ريال</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>رسوم التوصيل</Text>
            <Text style={styles.summaryValue}>{deliveryFee} ريال</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>الضريبة (15%)</Text>
            <Text style={styles.summaryValue}>{tax.toFixed(2)} ريال</Text>
          </View>
          <View style={[styles.summaryItem, styles.totalItem]}>
            <Text style={styles.totalLabel}>الإجمالي</Text>
            <Text style={styles.totalValue}>{total.toFixed(2)} ريال</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>الإجمالي: {total.toFixed(2)} ريال</Text>
        </View>
        <TouchableOpacity style={styles.placeOrderButton} onPress={handlePlaceOrder}>
          <Text style={styles.placeOrderText}>تأكيد الطلب</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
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
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeholder: {
    width: 40,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 14,
    color: '#22C55E',
    fontWeight: '600',
    marginLeft: 4,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 14,
    color: '#22C55E',
    fontWeight: '600',
  },
  quantityContainer: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  addressCard: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  selectedAddressCard: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  addressText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  addressActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  editButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  deliveryTimeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  deliveryTimeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  selectedDeliveryTimeButton: {
    borderColor: '#22C55E',
    backgroundColor: '#22C55E',
  },
  deliveryTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 8,
  },
  selectedDeliveryTimeText: {
    color: '#FFFFFF',
  },
  paymentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  selectedPaymentCard: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentDetails: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  paymentNumber: {
    fontSize: 14,
    color: '#6B7280',
  },
  paymentExpiry: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  defaultBadge: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    textAlignVertical: 'top',
  },
  summarySection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 100,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  totalItem: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeOrderButton: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  placeOrderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
