import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function AddEnquiry() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_number: '',
    customer_address: '',
    enquiry_details: '',
  });

  const handleSubmit = async () => {
    if (!formData.customer_name || !formData.customer_number || !formData.enquiry_details) {
      Alert.alert('Error', 'Please fill all required fields marked with *');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/enquiries', formData);
      Alert.alert('Success', 'Enquiry added successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add enquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Enquiry</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>Customer Name *</Text>
          <TextInput style={styles.input} value={formData.customer_name} onChangeText={(text) => setFormData({ ...formData, customer_name: text })} placeholder="Enter customer name" />

          <Text style={styles.label}>Customer Number *</Text>
          <TextInput style={styles.input} value={formData.customer_number} onChangeText={(text) => setFormData({ ...formData, customer_number: text })} keyboardType="phone-pad" placeholder="Enter phone number" />

          <Text style={styles.label}>Customer Address</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.customer_address} onChangeText={(text) => setFormData({ ...formData, customer_address: text })} multiline numberOfLines={3} placeholder="Enter address (optional)" />

          <Text style={styles.label}>Enquiry Details *</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.enquiry_details} onChangeText={(text) => setFormData({ ...formData, enquiry_details: text })} multiline numberOfLines={5} placeholder="Describe the customer's enquiry" />

          <TouchableOpacity style={[styles.submitButton, loading && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Add Enquiry</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: Colors.text },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, fontSize: 16, color: Colors.text },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 32 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});