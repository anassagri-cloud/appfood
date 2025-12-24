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
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Home,
  Building,
  Star,
  Save,
  X,
} from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { getAddressesUrl } from "../../../config/api";

const MOCK_USER_ID = "user123";

export default function AddressesScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    full_address: "",
    building_number: "",
    floor_number: "",
    apartment_number: "",
    district: "",
    city: "",
    postal_code: "",
    special_instructions: "",
    is_default: false,
  });

  // جلب العناوين من API فقط
  const { data: addressesData, isLoading } = useQuery({
    queryKey: ["user-addresses", MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getAddressesUrl()}?user_id=${MOCK_USER_ID}`);
      
      if (!response.ok) {
        throw new Error("فشل في جلب العناوين");
      }
      
      const result = await response.json();
      return result.addresses || [];
    },
  });

  // إضافة عنوان جديد
  const addAddressMutation = useMutation({
    mutationFn: async (addressData) => {
      const response = await fetch(getAddressesUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: MOCK_USER_ID,
          ...addressData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في إضافة العنوان");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-addresses"]);
      resetForm();
      Alert.alert("نجح!", "تم إضافة العنوان بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  // تحديث عنوان
  const updateAddressMutation = useMutation({
    mutationFn: async ({ id, ...addressData }) => {
      const response = await fetch(getAddressesUrl(), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          user_id: MOCK_USER_ID,
          ...addressData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في تحديث العنوان");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-addresses"]);
      resetForm();
      Alert.alert("نجح!", "تم تحديث العنوان بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  // حذف عنوان
  const deleteAddressMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`${getAddressesUrl()}?id=${id}&user_id=${MOCK_USER_ID}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في حذف العنوان");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-addresses"]);
      Alert.alert("تم!", "تم حذف العنوان بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      full_address: "",
      building_number: "",
      floor_number: "",
      apartment_number: "",
      district: "",
      city: "",
      postal_code: "",
      special_instructions: "",
      is_default: false,
    });
    setIsAddingAddress(false);
    setEditingAddress(null);
  };

  const handleAddAddress = () => {
    setIsAddingAddress(true);
    resetForm();
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setFormData({
      title: address.title || "",
      full_address: address.full_address || "",
      building_number: address.building_number || "",
      floor_number: address.floor_number || "",
      apartment_number: address.apartment_number || "",
      district: address.district || "",
      city: address.city || "",
      postal_code: address.postal_code || "",
      special_instructions: address.special_instructions || "",
      is_default: address.is_default || false,
    });
  };

  const handleDeleteAddress = (address) => {
    Alert.alert(
      "تأكيد الحذف",
      `هل تريد حذف عنوان "${address.title}"؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: () => deleteAddressMutation.mutate(address.id),
        },
      ]
    );
  };

  const handleSaveAddress = () => {
    if (!formData.title || !formData.full_address || !formData.city) {
      Alert.alert("خطأ", "يرجى ملء الحقول المطلوبة");
      return;
    }

    if (editingAddress) {
      updateAddressMutation.mutate({ id: editingAddress.id, ...formData });
    } else {
      addAddressMutation.mutate(formData);
    }
  };

  const getAddressTypeIcon = (title) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("منزل") || lowerTitle.includes("بيت")) {
      return Home;
    } else if (lowerTitle.includes("عمل") || lowerTitle.includes("مكتب")) {
      return Building;
    }
    return MapPin;
  };

  const inputFields = [
    { key: "title", label: "عنوان المكان", required: true, placeholder: "المنزل، العمل، إلخ" },
    { key: "full_address", label: "العنوان الكامل", required: true, placeholder: "الشارع والحي والمدينة" },
    { key: "building_number", label: "رقم المبنى", placeholder: "رقم المبنى" },
    { key: "floor_number", label: "رقم الطابق", placeholder: "رقم الطابق" },
    { key: "apartment_number", label: "رقم الشقة/المكتب", placeholder: "رقم الشقة أو المكتب" },
    { key: "district", label: "الحي", placeholder: "اسم الحي" },
    { key: "city", label: "المدينة", required: true, placeholder: "اسم المدينة" },
    { key: "postal_code", label: "الرمز البريدي", placeholder: "12345" },
    { key: "special_instructions", label: "تعليمات خاصة", placeholder: "تعليمات للتوصيل (اختياري)", multiline: true },
  ];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FAFB" }}>
        <ActivityIndicator size="large" color="#22C55E" />
        <Text style={{ marginTop: 16, color: "#6B7280" }}>جاري تحميل العناوين...</Text>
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
          عناوين التوصيل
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
        {/* Add Address Button */}
        <TouchableOpacity
          onPress={handleAddAddress}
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
            إضافة عنوان جديد
          </Text>
        </TouchableOpacity>

        {/* Addresses List */}
        {addressesData && addressesData.length > 0 ? (
          addressesData.map((address) => {
            const IconComponent = getAddressTypeIcon(address.title);
            return (
              <View
                key={address.id}
                style={{
                  backgroundColor: "white",
                  borderRadius: 16,
                  padding: 20,
                  marginBottom: 16,
                  borderWidth: address.is_default ? 2 : 1,
                  borderColor: address.is_default ? "#22C55E" : "#E5E7EB",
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
                      onPress={() => handleDeleteAddress(address)}
                      style={{ marginRight: 8 }}
                    >
                      <Trash2 color="#EF4444" size={20} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleEditAddress(address)}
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
                      {address.is_default && (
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
                        {address.title}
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
                    
                    {address.is_default && (
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#22C55E",
                          fontWeight: "600",
                          marginBottom: 8,
                          textAlign: "right",
                        }}
                      >
                        العنوان الافتراضي
                      </Text>
                    )}

                    <Text
                      style={{
                        fontSize: 16,
                        color: "#374151",
                        lineHeight: 22,
                        marginBottom: 8,
                        textAlign: "right",
                      }}
                    >
                      {address.full_address}
                    </Text>

                    <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 }}>
                      {address.building_number && (
                        <Text style={{ fontSize: 14, color: "#6B7280" }}>
                          مبنى: {address.building_number}
                        </Text>
                      )}
                      {address.floor_number && (
                        <Text style={{ fontSize: 14, color: "#6B7280" }}>
                          طابق: {address.floor_number}
                        </Text>
                      )}
                      {address.apartment_number && (
                        <Text style={{ fontSize: 14, color: "#6B7280" }}>
                          شقة: {address.apartment_number}
                        </Text>
                      )}
                    </View>

                    {address.special_instructions && (
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#8B5CF6",
                          marginTop: 8,
                          fontStyle: "italic",
                          textAlign: "right",
                        }}
                      >
                        "{address.special_instructions}"
                      </Text>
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
            <MapPin color="#D1D5DB" size={48} />
            <Text
              style={{
                fontSize: 18,
                color: "#6B7280",
                marginTop: 16,
                textAlign: "center",
              }}
            >
              لا توجد عناوين محفوظة
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#9CA3AF",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              اضغط على "إضافة عنوان جديد" لحفظ عنوانك
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Address Modal */}
      <Modal
        visible={isAddingAddress || editingAddress !== null}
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
                {editingAddress ? "تحديث العنوان" : "إضافة عنوان جديد"}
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
              {inputFields.map((field) => (
                <View key={field.key} style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 8,
                      textAlign: "right",
                    }}
                  >
                    {field.label}
                    {field.required && <Text style={{ color: "#EF4444" }}> *</Text>}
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
                      minHeight: field.multiline ? 80 : 52,
                      textAlignVertical: field.multiline ? "top" : "center",
                    }}
                    value={formData[field.key]}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, [field.key]: text }))
                    }
                    placeholder={field.placeholder}
                    placeholderTextColor="#9CA3AF"
                    multiline={field.multiline}
                  />
                </View>
              ))}

              {/* Default Address Toggle */}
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
                  جعل هذا العنوان الافتراضي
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
                onPress={handleSaveAddress}
                disabled={addAddressMutation.isPending || updateAddressMutation.isPending}
                style={{
                  backgroundColor: "#22C55E",
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity:
                    addAddressMutation.isPending || updateAddressMutation.isPending
                      ? 0.7
                      : 1,
                }}
              >
                {(addAddressMutation.isPending || updateAddressMutation.isPending) ? (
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
                  {editingAddress ? "تحديث العنوان" : "حفظ العنوان"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingAnimatedView>
      </Modal>
    </View>
  );
}