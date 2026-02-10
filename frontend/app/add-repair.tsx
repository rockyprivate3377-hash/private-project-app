import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function AddRepair() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    serial_number: '',
    mobile_image: '',
    brand: '',
    model: '',
    ram: '',
    rom: '',
    repair_status: 'Pending',
    repair_cost: '',
    selling_price: '',
    udhar_amount: '',
    customer_name: '',
    customer_number: '',
    customer_address: '',
    notes: '',
  });

  const handleSubmit = async () => {
    if (!formData.serial_number || !formData.brand || !formData.model || !formData.ram || !formData.rom || !formData.customer_name || !formData.customer_number) {
      Alert.alert('Error', 'Please fill all required fields marked with *');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        mobile_image: formData.mobile_image || 'placeholder',
        repair_cost: formData.repair_cost ? parseFloat(formData.repair_cost) : null,
        selling_price: formData.selling_price ? parseFloat(formData.selling_price) : null,
        udhar_amount: formData.udhar_amount ? parseFloat(formData.udhar_amount) : null,
      };

      await api.post('/api/repairs', payload);
      Alert.alert('Success', 'Repair service added successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add repair');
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
        <Text style={styles.title}>Add Repair</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionTitle}>Device Information</Text>

          <Text style={styles.label}>Serial Number *</Text>
          <TextInput style={styles.input} value={formData.serial_number} onChangeText={(text) => setFormData({ ...formData, serial_number: text })} placeholder="Enter serial number" />

          <Text style={styles.label}>Brand *</Text>
          <TextInput style={styles.input} value={formData.brand} onChangeText={(text) => setFormData({ ...formData, brand: text })} placeholder="Enter brand" />

          <Text style={styles.label}>Model *</Text>
          <TextInput style={styles.input} value={formData.model} onChangeText={(text) => setFormData({ ...formData, model: text })} placeholder="Enter model" />

          <Text style={styles.label}>RAM *</Text>
          <TextInput style={styles.input} value={formData.ram} onChangeText={(text) => setFormData({ ...formData, ram: text })} placeholder="e.g., 8GB" />

          <Text style={styles.label}>ROM *</Text>
          <TextInput style={styles.input} value={formData.rom} onChangeText={(text) => setFormData({ ...formData, rom: text })} placeholder="e.g., 128GB" />

          <Text style={styles.sectionTitle}>Repair Details</Text>

          <Text style={styles.label}>Repair Status</Text>
          <TextInput style={styles.input} value={formData.repair_status} onChangeText={(text) => setFormData({ ...formData, repair_status: text })} placeholder="Pending, In Progress, Completed" />

          <Text style={styles.label}>Repair Cost</Text>
          <TextInput style={styles.input} value={formData.repair_cost} onChangeText={(text) => setFormData({ ...formData, repair_cost: text })} keyboardType="numeric" placeholder="Enter repair cost" />

          <Text style={styles.label}>Selling Price</Text>
          <TextInput style={styles.input} value={formData.selling_price} onChangeText={(text) => setFormData({ ...formData, selling_price: text })} keyboardType="numeric" placeholder="Enter selling price" />

          <Text style={styles.label}>Udhar Amount</Text>
          <TextInput style={styles.input} value={formData.udhar_amount} onChangeText={(text) => setFormData({ ...formData, udhar_amount: text })} keyboardType="numeric" placeholder="Enter udhar amount" />

          <Text style={styles.sectionTitle}>Customer Information</Text>

          <Text style={styles.label}>Customer Name *</Text>
          <TextInput style={styles.input} value={formData.customer_name} onChangeText={(text) => setFormData({ ...formData, customer_name: text })} placeholder="Enter customer name" />

          <Text style={styles.label}>Customer Number *</Text>
          <TextInput style={styles.input} value={formData.customer_number} onChangeText={(text) => setFormData({ ...formData, customer_number: text })} keyboardType="phone-pad" placeholder="Enter phone number" />

          <Text style={styles.label}>Customer Address</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.customer_address} onChangeText={(text) => setFormData({ ...formData, customer_address: text })} multiline numberOfLines={3} placeholder="Enter address" />

          <Text style={styles.label}>Notes</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.notes} onChangeText={(text) => setFormData({ ...formData, notes: text })} multiline numberOfLines={3} placeholder="Additional notes" />

          <TouchableOpacity style={[styles.submitButton, loading && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Add Repair Service</Text>}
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
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: 16, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, fontSize: 16, color: Colors.text },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 32 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});