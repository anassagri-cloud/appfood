import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  CreditCard,
  Plus,
  Edit3,
  Trash2,
  Star,
  Save,
  X,
  Smartphone,
  Shield,
} from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

const MOCK_USER_ID = "user123";

export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);

  const [formData, setFormData] = useState({
    payment_type: "credit_card",
    card_last_four: "",
    card_brand: "",
    cardholder_name: "",
    expiry_month: "",
    expiry_year: "",
    is_default: false,
  });

  // جلب طرق الدفع
  const { data: paymentMethodsData, isLoading } = useQuery({
    queryKey: ["user-payment-methods", MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`/api/payment-methods?user_id=${MOCK_USER_ID}`);
      if (!response.ok) {
        throw new Error("فشل في جلب طرق الدفع");
      }
      const result = await response.json();
      return result.payment_methods || [];
    },
  });

  // إضافة طريقة دفع جديدة
  const addPaymentMethodMutation = useMutation({
    mutationFn: async (paymentData) => {
      const response = await fetch("/api/payment-methods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: MOCK_USER_ID,
          ...paymentData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في إضافة طريقة الدفع");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-payment-methods"]);
      resetForm();
      Alert.alert("نجح!", "تم إضافة طريقة الدفع بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  // تحديث طريقة دفع
  const updatePaymentMethodMutation = useMutation({
    mutationFn: async ({ id, ...paymentData }) => {
      const response = await fetch("/api/payment-methods", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          user_id: MOCK_USER_ID,
          ...paymentData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في تحديث طريقة الدفع");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-payment-methods"]);
      resetForm();
      Alert.alert("نجح!", "تم تحديث طريقة الدفع بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  // حذف طريقة دفع
  const deletePaymentMethodMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/payment-methods?id=${id}&user_id=${MOCK_USER_ID}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في حذف طريقة الدفع");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-payment-methods"]);
      Alert.alert("تم!", "تم حذف طريقة الدفع بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      payment_type: "credit_card",
      card_last_four: "",
      card_brand: "",
      cardholder_name: "",
      expiry_month: "",
      expiry_year: "",
      is_default: false,
    });
    setIsAddingPayment(false);
    setEditingPayment(null);
  };

  const handleAddPayment = () => {
    setIsAddingPayment(true);
    resetForm();
  };

  const handleEditPayment = (payment) => {
    setEditingPayment(payment);
    setFormData({
      payment_type: payment.payment_type || "credit_card",
      card_last_four: payment.card_last_four || "",
      card_brand: payment.card_brand || "",
      cardholder_name: payment.cardholder_name || "",
      expiry_month: payment.expiry_month?.toString() || "",
      expiry_year: payment.expiry_year?.toString() || "",
      is_default: payment.is_default || false,
    });
  };

  const handleDeletePayment = (payment) => {
    Alert.alert(
      "تأكيد الحذف",
      `هل تريد حذف بطاقة ${payment.card_brand} المنتهية بـ ${payment.card_last_four}؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: () => deletePaymentMethodMutation.mutate(payment.id),
        },
      ]
    );
  };

  const handleSavePayment = () => {
    if (!formData.cardholder_name) {
      Alert.alert("خطأ", "يرجى إدخال اسم حامل البطاقة");
      return;
    }

    if (formData.payment_type === "credit_card" || formData.payment_type === "debit_card") {
      if (!formData.card_last_four || !formData.expiry_month || !formData.expiry_year) {
        Alert.alert("خطأ", "يرجى ملء جميع بيانات البطاقة");
        return;
      }
    }

    const paymentData = {
      ...formData,
      expiry_month: formData.expiry_month ? parseInt(formData.expiry_month) : null,
      expiry_year: formData.expiry_year ? parseInt(formData.expiry_year) : null,
    };

    if (editingPayment) {
      updatePaymentMethodMutation.mutate({ id: editingPayment.id, ...paymentData });
    } else {
      addPaymentMethodMutation.mutate(paymentData);
    }
  };

  const getPaymentIcon = (paymentType) => {
    switch (paymentType) {
      case "apple_pay":
        return Smartphone;
      case "stc_pay":
        return Smartphone;
      case "mada":
        return CreditCard;
      default:
        return CreditCard;
    }
  };

  const getPaymentDisplayName = (paymentType) => {
    const names = {
      credit_card: "بطاقة ائتمان",
      debit_card: "بطاقة خصم",
      apple_pay: "Apple Pay",
      stc_pay: "STC Pay",
      mada: "مدى",
    };
    return names[paymentType] || paymentType;
  };

  const paymentTypes = [
    { value: "credit_card", label: "بطاقة ائتمان", icon: CreditCard },
    { value: "debit_card", label: "بطاقة خصم", icon: CreditCard },
    { value: "mada", label: "مدى", icon: CreditCard },
    { value: "apple_pay", label: "Apple Pay", icon: Smartphone },
    { value: "stc_pay", label: "STC Pay", icon: Smartphone },
  ];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FAFB" }}>
        <ActivityIndicator size="large" color="#22C55E" />
        <Text style={{ marginTop: 16, color: "#6B7280" }}>جاري تحميل طرق الدفع...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "white",
          paddingTop: insets.top + 20,
          paddingBottom: 20,
          paddingHorizontal: 20,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
          <ArrowLeft color="#111827" size={24} />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: "#111827",
            flex: 1,
            textAlign: "center",
            marginRight: 24,
          }}
        >
          طرق الدفع
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Add Payment Button */}
        <TouchableOpacity
          onPress={handleAddPayment}
          style={{
            backgroundColor: "#22C55E",
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 20,
          }}
        >
          <Plus color="white" size={20} style={{ marginLeft: 8 }} />
          <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>
            إضافة طريقة دفع جديدة
          </Text>
        </TouchableOpacity>

        {/* Security Note */}
        <View
          style={{
            backgroundColor: "#EBF8FF",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text
              style={{
                fontSize: 14,
                color: "#1E40AF",
                lineHeight: 20,
                textAlign: "right",
              }}
            >
              جميع معلومات الدفع محمية بتشفير 256-bit SSL ولا يتم حفظ أرقام البطاقات كاملة
            </Text>
          </View>
          <Shield color="#1E40AF" size={24} />
        </View>

        {/* Payment Methods List */}
        {paymentMethodsData && paymentMethodsData.length > 0 ? (
          paymentMethodsData.map((payment) => {
            const IconComponent = getPaymentIcon(payment.payment_type);
            return (
              <View
                key={payment.id}
                style={{
                  backgroundColor: "white",
                  borderRadius: 16,
                  padding: 20,
                  marginBottom: 16,
                  borderWidth: payment.is_default ? 2 : 1,
                  borderColor: payment.is_default ? "#22C55E" : "#E5E7EB",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 12,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <TouchableOpacity
                      onPress={() => handleDeletePayment(payment)}
                      style={{ marginRight: 8 }}
                    >
                      <Trash2 color="#EF4444" size={20} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleEditPayment(payment)}
                      style={{ marginRight: 8 }}
                    >
                      <Edit3 color="#6B7280" size={20} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 4,
                      }}
                    >
                      {payment.is_default && (
                        <Star color="#22C55E" size={16} fill="#22C55E" style={{ marginRight: 8 }} />
                      )}
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: "bold",
                          color: "#111827",
                          flex: 1,
                          textAlign: "right",
                        }}
                      >
                        {getPaymentDisplayName(payment.payment_type)}
                      </Text>
                      <View
                        style={{
                          backgroundColor: "#F3F4F6",
                          borderRadius: 12,
                          padding: 8,
                          marginRight: 12,
                        }}
                      >
                        <IconComponent color="#6B7280" size={20} />
                      </View>
                    </View>
                    
                    {payment.is_default && (
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#22C55E",
                          fontWeight: "600",
                          marginBottom: 8,
                          textAlign: "right",
                        }}
                      >
                        طريقة الدفع الافتراضية
                      </Text>
                    )}

                    <Text
                      style={{
                        fontSize: 16,
                        color: "#374151",
                        marginBottom: 4,
                        textAlign: "right",
                      }}
                    >
                      {payment.cardholder_name}
                    </Text>

                    {payment.card_last_four && (
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6B7280",
                          marginBottom: 4,
                          textAlign: "right",
                        }}
                      >
                        •••• •••• •••• {payment.card_last_four}
                      </Text>
                    )}

                    {payment.card_brand && (
                      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
                        <Text style={{ fontSize: 14, color: "#8B5CF6", fontWeight: "600" }}>
                          {payment.card_brand}
                        </Text>
                        {payment.expiry_month && payment.expiry_year && (
                          <Text style={{ fontSize: 14, color: "#6B7280" }}>
                            انتهاء: {String(payment.expiry_month).padStart(2, '0')}/{payment.expiry_year}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })
        ) : (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 40,
              alignItems: "center",
              marginTop: 40,
            }}
          >
            <CreditCard color="#D1D5DB" size={48} />
            <Text
              style={{
                fontSize: 18,
                color: "#6B7280",
                marginTop: 16,
                textAlign: "center",
              }}
            >
              لا توجد طرق دفع محفوظة
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#9CA3AF",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              اضغط على "إضافة طريقة دفع جديدة" لحفظ بطاقتك
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Payment Modal */}
      <Modal
        visible={isAddingPayment || editingPayment !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
          <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
            {/* Modal Header */}
            <View
              style={{
                backgroundColor: "white",
                paddingTop: insets.top + 20,
                paddingBottom: 20,
                paddingHorizontal: 20,
                borderBottomWidth: 1,
                borderBottomColor: "#E5E7EB",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <TouchableOpacity onPress={resetForm}>
                <X color="#111827" size={24} />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                }}
              >
                {editingPayment ? "تحديث طريقة الدفع" : "إضافة طريقة دفع"}
              </Text>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                padding: 20,
                paddingBottom: 100,
              }}
              showsVerticalScrollIndicator={false}
            >
              {/* Payment Type Selection */}
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#111827",
                    marginBottom: 12,
                    textAlign: "right",
                  }}
                >
                  نوع طريقة الدفع
                </Text>

                <View style={{ gap: 8 }}>
                  {paymentTypes.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      onPress={() =>
                        setFormData((prev) => ({ ...prev, payment_type: type.value }))
                      }
                      style={{
                        backgroundColor:
                          formData.payment_type === type.value ? "#22C55E" : "white",
                        borderWidth: 1,
                        borderColor:
                          formData.payment_type === type.value ? "#22C55E" : "#E5E7EB",
                        borderRadius: 12,
                        padding: 16,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <type.icon
                        color={formData.payment_type === type.value ? "white" : "#6B7280"}
                        size={20}
                      />
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: formData.payment_type === type.value ? "white" : "#374151",
                          flex: 1,
                          textAlign: "right",
                          marginRight: 16,
                        }}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Cardholder Name */}
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#111827",
                    marginBottom: 8,
                    textAlign: "right",
                  }}
                >
                  اسم حامل البطاقة <Text style={{ color: "#EF4444" }}>*</Text>
                </Text>

                <TextInput
                  style={{
                    backgroundColor: "white",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                    borderRadius: 12,
                    padding: 16,
                    fontSize: 16,
                    textAlign: "right",
                    minHeight: 52,
                  }}
                  value={formData.cardholder_name}
                  onChangeText={(text) =>
                    setFormData((prev) => ({ ...prev, cardholder_name: text }))
                  }
                  placeholder="الاسم كما يظهر على البطاقة"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Card Details (for card types only) */}
              {(formData.payment_type === "credit_card" || 
                formData.payment_type === "debit_card" || 
                formData.payment_type === "mada") && (
                <>
                  {/* Card Last Four */}
                  <View style={{ marginBottom: 20 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: "#111827",
                        marginBottom: 8,
                        textAlign: "right",
                      }}
                    >
                      آخر 4 أرقام من البطاقة <Text style={{ color: "#EF4444" }}>*</Text>
                    </Text>

                    <TextInput
                      style={{
                        backgroundColor: "white",
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        borderRadius: 12,
                        padding: 16,
                        fontSize: 16,
                        textAlign: "right",
                        minHeight: 52,
                      }}
                      value={formData.card_last_four}
                      onChangeText={(text) =>
                        setFormData((prev) => ({ ...prev, card_last_four: text }))
                      }
                      placeholder="1234"
                      placeholderTextColor="#9CA3AF"
                      maxLength={4}
                      keyboardType="numeric"
                    />
                  </View>

                  {/* Card Brand */}
                  <View style={{ marginBottom: 20 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: "#111827",
                        marginBottom: 8,
                        textAlign: "right",
                      }}
                    >
                      نوع البطاقة
                    </Text>

                    <TextInput
                      style={{
                        backgroundColor: "white",
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        borderRadius: 12,
                        padding: 16,
                        fontSize: 16,
                        textAlign: "right",
                        minHeight: 52,
                      }}
                      value={formData.card_brand}
                      onChangeText={(text) =>
                        setFormData((prev) => ({ ...prev, card_brand: text }))
                      }
                      placeholder="فيزا، ماستركارد، مدى"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  {/* Expiry Date */}
                  <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: "#111827",
                          marginBottom: 8,
                          textAlign: "right",
                        }}
                      >
                        السنة <Text style={{ color: "#EF4444" }}>*</Text>
                      </Text>

                      <TextInput
                        style={{
                          backgroundColor: "white",
                          borderWidth: 1,
                          borderColor: "#E5E7EB",
                          borderRadius: 12,
                          padding: 16,
                          fontSize: 16,
                          textAlign: "center",
                          minHeight: 52,
                        }}
                        value={formData.expiry_year}
                        onChangeText={(text) =>
                          setFormData((prev) => ({ ...prev, expiry_year: text }))
                        }
                        placeholder="2027"
                        placeholderTextColor="#9CA3AF"
                        maxLength={4}
                        keyboardType="numeric"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: "#111827",
                          marginBottom: 8,
                          textAlign: "right",
                        }}
                      >
                        الشهر <Text style={{ color: "#EF4444" }}>*</Text>
                      </Text>

                      <TextInput
                        style={{
                          backgroundColor: "white",
                          borderWidth: 1,
                          borderColor: "#E5E7EB",
                          borderRadius: 12,
                          padding: 16,
                          fontSize: 16,
                          textAlign: "center",
                          minHeight: 52,
                        }}
                        value={formData.expiry_month}
                        onChangeText={(text) =>
                          setFormData((prev) => ({ ...prev, expiry_month: text }))
                        }
                        placeholder="12"
                        placeholderTextColor="#9CA3AF"
                        maxLength={2}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </>
              )}

              {/* Default Payment Toggle */}
              <TouchableOpacity
                onPress={() =>
                  setFormData((prev) => ({ ...prev, is_default: !prev.is_default }))
                }
                style={{
                  backgroundColor: "white",
                  borderRadius: 12,
                  padding: 20,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  marginBottom: 20,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: formData.is_default ? "#22C55E" : "transparent",
                    borderWidth: 2,
                    borderColor: formData.is_default ? "#22C55E" : "#D1D5DB",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {formData.is_default && <Star color="white" size={12} fill="white" />}
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#111827",
                    flex: 1,
                    textAlign: "right",
                    marginRight: 16,
                  }}
                >
                  جعل هذه طريقة الدفع الافتراضية
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Save Button */}
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "white",
                padding: 20,
                paddingBottom: insets.bottom + 20,
                borderTopWidth: 1,
                borderTopColor: "#E5E7EB",
              }}
            >
              <TouchableOpacity
                onPress={handleSavePayment}
                disabled={addPaymentMethodMutation.isPending || updatePaymentMethodMutation.isPending}
                style={{
                  backgroundColor: "#22C55E",
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity:
                    addPaymentMethodMutation.isPending || updatePaymentMethodMutation.isPending
                      ? 0.7
                      : 1,
                }}
              >
                {(addPaymentMethodMutation.isPending || updatePaymentMethodMutation.isPending) ? (
                  <ActivityIndicator color="white" style={{ marginLeft: 8 }} />
                ) : (
                  <Save color="white" size={20} style={{ marginLeft: 8 }} />
                )}
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "bold",
                  }}
                >
                  {editingPayment ? "تحديث طريقة الدفع" : "حفظ طريقة الدفع"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingAnimatedView>
      </Modal>
    </View>
  );
}