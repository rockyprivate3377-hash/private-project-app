import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function EditMobileStock() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    phone_type: '',
    serial_number: '',
    brand: '',
    model: '',
    ram: '',
    rom: '',
    quantity: '',
    purchase_price: '',
    mop: '',
    description: '',
    distributor_name: '',
    distributor_number: '',
    distributor_address: '',
  });

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const response = await api.get(`/api/mobile-stock/${id}`);
      const stock = response.data;
      setFormData({
        phone_type: stock.phone_type || '',
        serial_number: stock.serial_number || '',
        brand: stock.brand || '',
        model: stock.model || '',
        ram: stock.ram || '',
        rom: stock.rom || '',
        quantity: String(stock.quantity || ''),
        purchase_price: String(stock.purchase_price || ''),
        mop: stock.mop ? String(stock.mop) : '',
        description: stock.description || '',
        distributor_name: stock.distributor_name || '',
        distributor_number: stock.distributor_number || '',
        distributor_address: stock.distributor_address || '',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load stock details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.serial_number || !formData.brand || !formData.model || !formData.ram || !formData.rom || !formData.purchase_price || !formData.distributor_name) {
      Alert.alert('Error', 'Please fill all required fields marked with *');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity) || 1,
        purchase_price: parseFloat(formData.purchase_price),
        mop: formData.mop ? parseFloat(formData.mop) : null,
      };

      await api.put(`/api/mobile-stock/${id}`, payload);
      Alert.alert('Success', 'Mobile stock updated successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Mobile Stock</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>Phone Type *</Text>
          <TextInput style={styles.input} value={formData.phone_type} onChangeText={(text) => setFormData({ ...formData, phone_type: text })} />

          <Text style={styles.label}>Serial Number *</Text>
          <TextInput style={styles.input} value={formData.serial_number} onChangeText={(text) => setFormData({ ...formData, serial_number: text })} />

          <Text style={styles.label}>Brand *</Text>
          <TextInput style={styles.input} value={formData.brand} onChangeText={(text) => setFormData({ ...formData, brand: text })} />

          <Text style={styles.label}>Model *</Text>
          <TextInput style={styles.input} value={formData.model} onChangeText={(text) => setFormData({ ...formData, model: text })} />

          <Text style={styles.label}>RAM *</Text>
          <TextInput style={styles.input} value={formData.ram} onChangeText={(text) => setFormData({ ...formData, ram: text })} />

          <Text style={styles.label}>ROM *</Text>
          <TextInput style={styles.input} value={formData.rom} onChangeText={(text) => setFormData({ ...formData, rom: text })} />

          <Text style={styles.label}>Quantity *</Text>
          <TextInput style={styles.input} value={formData.quantity} onChangeText={(text) => setFormData({ ...formData, quantity: text })} keyboardType="numeric" />

          <Text style={styles.label}>Purchase Price *</Text>
          <TextInput style={styles.input} value={formData.purchase_price} onChangeText={(text) => setFormData({ ...formData, purchase_price: text })} keyboardType="numeric" />

          <Text style={styles.label}>MOP</Text>
          <TextInput style={styles.input} value={formData.mop} onChangeText={(text) => setFormData({ ...formData, mop: text })} keyboardType="numeric" />

          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.description} onChangeText={(text) => setFormData({ ...formData, description: text })} multiline numberOfLines={3} />

          <Text style={styles.label}>Distributor Name *</Text>
          <TextInput style={styles.input} value={formData.distributor_name} onChangeText={(text) => setFormData({ ...formData, distributor_name: text })} />

          <Text style={styles.label}>Distributor Number</Text>
          <TextInput style={styles.input} value={formData.distributor_number} onChangeText={(text) => setFormData({ ...formData, distributor_number: text })} keyboardType="phone-pad" />

          <Text style={styles.label}>Distributor Address</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.distributor_address} onChangeText={(text) => setFormData({ ...formData, distributor_address: text })} multiline numberOfLines={3} />

          <TouchableOpacity style={[styles.submitButton, saving && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Update Stock</Text>}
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
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, fontSize: 16, color: Colors.text },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 32 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});