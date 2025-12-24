import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

// Component Library
const componentLibrary = [
  {
    id: 'button',
    name: 'زر',
    icon: 'radio-button-on',
    category: 'interactive',
    component: {
      type: 'button',
      props: {
        text: 'زر جديد',
        variant: 'primary',
        size: 'medium',
      },
      styles: {
        backgroundColor: '#6B8E23',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
      },
    },
  },
  {
    id: 'text',
    name: 'نص',
    icon: 'text',
    category: 'content',
    component: {
      type: 'text',
      props: {
        content: 'نص جديد',
        fontSize: 16,
        color: '#333333',
      },
      styles: {
        fontSize: 16,
        color: '#333333',
        textAlign: 'right',
      },
    },
  },
  {
    id: 'image',
    name: 'صورة',
    icon: 'image',
    category: 'content',
    component: {
      type: 'image',
      props: {
        src: 'https://via.placeholder.com/200x150',
        alt: 'صورة',
      },
      styles: {
        width: 200,
        height: 150,
        borderRadius: 8,
      },
    },
  },
  {
    id: 'input',
    name: 'حقل إدخال',
    icon: 'create',
    category: 'form',
    component: {
      type: 'input',
      props: {
        placeholder: 'أدخل النص هنا',
        type: 'text',
      },
      styles: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
      },
    },
  },
  {
    id: 'card',
    name: 'بطاقة',
    icon: 'card',
    category: 'layout',
    component: {
      type: 'card',
      props: {
        title: 'عنوان البطاقة',
        content: 'محتوى البطاقة',
      },
      styles: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      },
    },
  },
  {
    id: 'list',
    name: 'قائمة',
    icon: 'list',
    category: 'layout',
    component: {
      type: 'list',
      props: {
        items: ['عنصر 1', 'عنصر 2', 'عنصر 3'],
      },
      styles: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
      },
    },
  },
];

// App Templates
const appTemplates = [
  {
    id: 'restaurant',
    name: 'تطبيق مطعم',
    description: 'قالب متكامل لتطبيق مطعم مع قائمة الطعام والطلبات',
    thumbnail: 'https://via.placeholder.com/200x150/6B8E23/FFFFFF?text=مطعم',
    components: [
      { type: 'header', props: { title: 'مطعمنا' } },
      { type: 'menu', props: { items: [] } },
      { type: 'order', props: {} },
    ],
  },
  {
    id: 'ecommerce',
    name: 'متجر إلكتروني',
    description: 'قالب متجر إلكتروني مع سلة التسوق والدفع',
    thumbnail: 'https://via.placeholder.com/200x150/3B82F6/FFFFFF?text=متجر',
    components: [
      { type: 'header', props: { title: 'متجرنا' } },
      { type: 'products', props: { items: [] } },
      { type: 'cart', props: {} },
    ],
  },
  {
    id: 'blog',
    name: 'مدونة',
    description: 'قالب مدونة مع المقالات والتعليقات',
    thumbnail: 'https://via.placeholder.com/200x150/10B981/FFFFFF?text=مدونة',
    components: [
      { type: 'header', props: { title: 'مدونتنا' } },
      { type: 'posts', props: { items: [] } },
      { type: 'comments', props: {} },
    ],
  },
];

export default function AppBuilderScreen() {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [appName, setAppName] = useState('');
  const [appDescription, setAppDescription] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showComponentModal, setShowComponentModal] = useState(false);
  const [canvasComponents, setCanvasComponents] = useState([]);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showPropertiesModal, setShowPropertiesModal] = useState(false);

  const handleCreateApp = () => {
    if (!appName.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم التطبيق');
      return;
    }

    if (!selectedTemplate) {
      Alert.alert('خطأ', 'يرجى اختيار قالب للتطبيق');
      return;
    }

    // Create new app
    const newApp = {
      id: Date.now().toString(),
      name: appName,
      description: appDescription,
      template: selectedTemplate,
      components: canvasComponents,
      createdAt: new Date().toISOString(),
      status: 'draft',
    };

    Alert.alert(
      'تم إنشاء التطبيق',
      `تم إنشاء التطبيق "${appName}" بنجاح`,
      [
        {
          text: 'موافق',
          onPress: () => {
            // Navigate to app editor
            router.push(`/admin/app-editor/${newApp.id}`);
          },
        },
      ]
    );
  };

  const handleAddComponent = (component) => {
    const newComponent = {
      id: Date.now().toString(),
      ...component,
      position: { x: 20, y: canvasComponents.length * 80 + 20 },
    };
    setCanvasComponents([...canvasComponents, newComponent]);
    setShowComponentModal(false);
  };

  const handleSelectComponent = (component) => {
    setSelectedComponent(component);
    setShowPropertiesModal(true);
  };

  const handleUpdateComponent = (componentId, updates) => {
    setCanvasComponents(
      canvasComponents.map((comp) =>
        comp.id === componentId ? { ...comp, ...updates } : comp
      )
    );
    setShowPropertiesModal(false);
    setSelectedComponent(null);
  };

  const handleDeleteComponent = (componentId) => {
    Alert.alert(
      'حذف المكون',
      'هل أنت متأكد من حذف هذا المكون؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: () => {
            setCanvasComponents(
              canvasComponents.filter((comp) => comp.id !== componentId)
            );
          },
        },
      ]
    );
  };

  const renderComponent = (component) => {
    switch (component.type) {
      case 'button':
        return (
          <TouchableOpacity
            key={component.id}
            style={[component.styles, styles.componentContainer]}
            onPress={() => handleSelectComponent(component)}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
              {component.props.text}
            </Text>
          </TouchableOpacity>
        );
      case 'text':
        return (
          <Text
            key={component.id}
            style={[component.styles, styles.componentContainer]}
            onPress={() => handleSelectComponent(component)}
          >
            {component.props.content}
          </Text>
        );
      case 'image':
        return (
          <View
            key={component.id}
            style={[styles.componentContainer, { backgroundColor: '#F3F4F6' }]}
            onTouchEnd={() => handleSelectComponent(component)}
          >
            <Ionicons name="image" size={40} color="#9CA3AF" />
            <Text style={styles.componentPlaceholder}>صورة</Text>
          </View>
        );
      case 'input':
        return (
          <TextInput
            key={component.id}
            style={[component.styles, styles.componentContainer]}
            placeholder={component.props.placeholder}
            onFocus={() => handleSelectComponent(component)}
          />
        );
      case 'card':
        return (
          <View
            key={component.id}
            style={[component.styles, styles.componentContainer]}
            onTouchEnd={() => handleSelectComponent(component)}
          >
            <Text style={styles.cardTitle}>{component.props.title}</Text>
            <Text style={styles.cardContent}>{component.props.content}</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>منشئ التطبيقات</Text>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleCreateApp}
        >
          <Ionicons name="checkmark" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* App Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات التطبيق</Text>
          <TextInput
            style={styles.input}
            placeholder="اسم التطبيق"
            value={appName}
            onChangeText={setAppName}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="وصف التطبيق"
            value={appDescription}
            onChangeText={setAppDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Template Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>اختر قالب</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowTemplateModal(true)}
            >
              <Ionicons name="add" size={20} color="#6B8E23" />
              <Text style={styles.addButtonText}>اختيار قالب</Text>
            </TouchableOpacity>
          </View>

          {selectedTemplate && (
            <View style={styles.selectedTemplate}>
              <Text style={styles.templateName}>{selectedTemplate.name}</Text>
              <Text style={styles.templateDescription}>
                {selectedTemplate.description}
              </Text>
            </View>
          )}
        </View>

        {/* Component Library */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>مكتبة المكونات</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowComponentModal(true)}
            >
              <Ionicons name="add" size={20} color="#6B8E23" />
              <Text style={styles.addButtonText}>إضافة مكون</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {componentLibrary.map((component) => (
              <TouchableOpacity
                key={component.id}
                style={styles.componentCard}
                onPress={() => handleAddComponent(component.component)}
              >
                <Ionicons name={component.icon} size={30} color="#6B8E23" />
                <Text style={styles.componentName}>{component.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Canvas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>منطقة التصميم</Text>
          <View style={styles.canvas}>
            {canvasComponents.length === 0 ? (
              <View style={styles.emptyCanvas}>
                <Ionicons name="create" size={50} color="#9CA3AF" />
                <Text style={styles.emptyCanvasText}>
                  اسحب المكونات هنا لبدء التصميم
                </Text>
              </View>
            ) : (
              canvasComponents.map((component) => (
                <View key={component.id} style={styles.componentWrapper}>
                  {renderComponent(component)}
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteComponent(component.id)}
                  >
                    <Ionicons name="close" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Template Selection Modal */}
      <Modal
        visible={showTemplateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>اختر قالب</Text>
            <TouchableOpacity
              onPress={() => setShowTemplateModal(false)}
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.templateGrid}>
            {appTemplates.map((template) => (
              <TouchableOpacity
                key={template.id}
                style={styles.templateCard}
                onPress={() => {
                  setSelectedTemplate(template);
                  setShowTemplateModal(false);
                }}
              >
                <View style={styles.templateThumbnail}>
                  <Ionicons name="image" size={40} color="#9CA3AF" />
                </View>
                <Text style={styles.templateCardName}>{template.name}</Text>
                <Text style={styles.templateCardDescription}>
                  {template.description}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Component Selection Modal */}
      <Modal
        visible={showComponentModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>اختر مكون</Text>
            <TouchableOpacity
              onPress={() => setShowComponentModal(false)}
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.componentGrid}>
            {componentLibrary.map((component) => (
              <TouchableOpacity
                key={component.id}
                style={styles.componentModalCard}
                onPress={() => handleAddComponent(component.component)}
              >
                <Ionicons name={component.icon} size={30} color="#6B8E23" />
                <Text style={styles.componentModalName}>{component.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Component Properties Modal */}
      <Modal
        visible={showPropertiesModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>خصائص المكون</Text>
            <TouchableOpacity
              onPress={() => setShowPropertiesModal(false)}
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          {selectedComponent && (
            <ScrollView style={styles.propertiesContainer}>
              <Text style={styles.propertyLabel}>النص:</Text>
              <TextInput
                style={styles.propertyInput}
                value={selectedComponent.props.text || selectedComponent.props.content || ''}
                onChangeText={(text) => {
                  const updates = selectedComponent.type === 'button' 
                    ? { props: { ...selectedComponent.props, text } }
                    : { props: { ...selectedComponent.props, content: text } };
                  handleUpdateComponent(selectedComponent.id, updates);
                }}
              />

              <Text style={styles.propertyLabel}>اللون:</Text>
              <View style={styles.colorPicker}>
                {['#6B8E23', '#3B82F6', '#EF4444', '#F59E0B', '#8B5CF6'].map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorOption, { backgroundColor: color }]}
                    onPress={() => {
                      const updates = {
                        styles: { ...selectedComponent.styles, backgroundColor: color }
                      };
                      handleUpdateComponent(selectedComponent.id, updates);
                    }}
                  />
                ))}
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B8E23',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    padding: 16,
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
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#6B8E23',
    fontWeight: '600',
    marginLeft: 4,
  },
  selectedTemplate: {
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6B8E23',
  },
  templateName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6B8E23',
  },
  templateDescription: {
    fontSize: 14,
    color: '#374151',
    marginTop: 4,
  },
  componentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginRight: 12,
    width: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  componentName: {
    fontSize: 12,
    color: '#374151',
    marginTop: 8,
    textAlign: 'center',
  },
  canvas: {
    minHeight: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    padding: 20,
  },
  emptyCanvas: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyCanvasText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
    textAlign: 'center',
  },
  componentWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  componentContainer: {
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  componentPlaceholder: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  deleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  cardContent: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  templateGrid: {
    flex: 1,
    padding: 20,
  },
  templateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  templateThumbnail: {
    height: 120,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  templateCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  templateCardDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  componentGrid: {
    flex: 1,
    padding: 20,
  },
  componentModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  componentModalName: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 12,
  },
  propertiesContainer: {
    flex: 1,
    padding: 20,
  },
  propertyLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    marginTop: 16,
  },
  propertyInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
});

