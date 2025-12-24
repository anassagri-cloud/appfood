import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, User, Mail, Phone, Calendar, Users, Save } from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { getUsersUrl } from "../../../config/api";

const MOCK_USER_ID = "user123";

export default function PersonalInfoScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
  });

  // جلب بيانات المستخدم من API فقط
  const { data: userData, isLoading } = useQuery({
    queryKey: ["user-profile", MOCK_USER_ID],
    queryFn: async () => {
      const response = await fetch(`${getUsersUrl()}?user_id=${MOCK_USER_ID}`);
      
      if (!response.ok) {
        throw new Error("فشل في جلب بيانات المستخدم");
      }
      
      const result = await response.json();
      
      // تعبئة النموذج بالبيانات الموجودة
      if (result.user) {
        setFormData({
          first_name: result.user.first_name || "",
          last_name: result.user.last_name || "",
          email: result.user.email || "",
          phone: result.user.phone || "",
          date_of_birth: result.user.date_of_birth || "",
          gender: result.user.gender || "",
        });
      }
      
      return result.user;
    },
  });

  // تحديث بيانات المستخدم
  const updateUserMutation = useMutation({
    mutationFn: async (userData) => {
      const response = await fetch(getUsersUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: MOCK_USER_ID,
          ...userData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في حفظ البيانات");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["user-profile"]);
      Alert.alert("نجح!", "تم حفظ بياناتك بنجاح");
    },
    onError: (error) => {
      Alert.alert("خطأ", error.message);
    },
  });

  const handleSave = () => {
    if (!formData.first_name || !formData.last_name || !formData.email) {
      Alert.alert("خطأ", "يرجى ملء الحقول المطلوبة");
      return;
    }

    updateUserMutation.mutate(formData);
  };

  const formatDateInput = (text) => {
    // تنسيق تاريخ الميلاد: YYYY-MM-DD
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 8) {
      return `${cleaned.substring(0, 4)}-${cleaned.substring(4, 6)}-${cleaned.substring(6, 8)}`;
    } else if (cleaned.length >= 6) {
      return `${cleaned.substring(0, 4)}-${cleaned.substring(4, 6)}-${cleaned.substring(6)}`;
    } else if (cleaned.length >= 4) {
      return `${cleaned.substring(0, 4)}-${cleaned.substring(4)}`;
    }
    return cleaned;
  };

  const formatPhoneInput = (text) => {
    // تنسيق رقم الهاتف السعودي
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.startsWith('966')) {
      return `+${cleaned.substring(0, 3)} ${cleaned.substring(3, 5)} ${cleaned.substring(5, 8)} ${cleaned.substring(8, 12)}`;
    } else if (cleaned.startsWith('05')) {
      return `+966 ${cleaned.substring(1, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6, 10)}`;
    }
    return text;
  };

  const inputFields = [
    {
      key: "first_name",
      label: "الاسم الأول",
      icon: User,
      required: true,
      placeholder: "أدخل اسمك الأول",
    },
    {
      key: "last_name",
      label: "اسم العائلة",
      icon: User,
      required: true,
      placeholder: "أدخل اسم عائلتك",
    },
    {
      key: "email",
      label: "البريد الإلكتروني",
      icon: Mail,
      required: true,
      placeholder: "your@email.com",
      keyboardType: "email-address",
    },
    {
      key: "phone",
      label: "رقم الهاتف",
      icon: Phone,
      placeholder: "+966 5x xxx xxxx",
      keyboardType: "phone-pad",
    },
    {
      key: "date_of_birth",
      label: "تاريخ الميلاد",
      icon: Calendar,
      placeholder: "YYYY-MM-DD",
    },
  ];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FAFB" }}>
        <ActivityIndicator size="large" color="#22C55E" />
        <Text style={{ marginTop: 16, color: "#6B7280" }}>جاري تحميل البيانات...</Text>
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
          المعلومات الشخصية
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Form Fields */}
        {inputFields.map((field) => (
          <View key={field.key} style={{ marginBottom: 20 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                  flex: 1,
                  textAlign: "right",
                }}
              >
                {field.label}
                {field.required && <Text style={{ color: "#EF4444" }}> *</Text>}
              </Text>
              <field.icon color="#6B7280" size={20} />
            </View>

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
              value={formData[field.key]}
              onChangeText={(text) => {
                let formattedText = text;
                if (field.key === "date_of_birth") {
                  formattedText = formatDateInput(text);
                } else if (field.key === "phone") {
                  formattedText = formatPhoneInput(text);
                }
                setFormData((prev) => ({
                  ...prev,
                  [field.key]: formattedText,
                }));
              }}
              placeholder={field.placeholder}
              placeholderTextColor="#9CA3AF"
              keyboardType={field.keyboardType || "default"}
            />
          </View>
        ))}

        {/* Gender Selection */}
        <View style={{ marginBottom: 20 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                flex: 1,
                textAlign: "right",
              }}
            >
              الجنس
            </Text>
            <Users color="#6B7280" size={20} />
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            {[
              { key: "male", label: "ذكر" },
              { key: "female", label: "أنثى" },
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                onPress={() =>
                  setFormData((prev) => ({
                    ...prev,
                    gender: prev.gender === option.key ? "" : option.key,
                  }))
                }
                style={{
                  flex: 1,
                  backgroundColor:
                    formData.gender === option.key ? "#22C55E" : "white",
                  borderWidth: 1,
                  borderColor:
                    formData.gender === option.key ? "#22C55E" : "#E5E7EB",
                  borderRadius: 12,
                  padding: 16,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: formData.gender === option.key ? "white" : "#6B7280",
                  }}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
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
          onPress={handleSave}
          disabled={updateUserMutation.isPending}
          style={{
            backgroundColor: "#22C55E",
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            opacity: updateUserMutation.isPending ? 0.7 : 1,
          }}
        >
          {updateUserMutation.isPending ? (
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
            حفظ البيانات
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}