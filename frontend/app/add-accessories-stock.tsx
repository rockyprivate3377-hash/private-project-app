import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function AddAccessoriesStock() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    serial_number: '',
    type: '',
    brand: '',
    model: '',
    quantity: '1',
    purchase_price: '',
    description: '',
    distributor_name: '',
    distributor_number: '',
    distributor_address: '',
  });

  const handleSubmit = async () => {
    if (!formData.serial_number || !formData.type || !formData.brand || 
        !formData.model || !formData.purchase_price || !formData.distributor_name) {
      Alert.alert('Error', 'Please fill all required fields marked with *');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity) || 1,
        purchase_price: parseFloat(formData.purchase_price),
      };

      await api.post('/api/accessories-stock', payload);
      Alert.alert('Success', 'Accessories stock added successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add stock');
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
        <Text style={styles.title}>Add Accessories</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>Serial Number *</Text>
          <TextInput
            style={styles.input}
            value={formData.serial_number}
            onChangeText={(text) => setFormData({ ...formData, serial_number: text })}
            placeholder="Enter serial number"
          />

          <Text style={styles.label}>Type * (e.g., Neckband, Buds, Cable, Charger)</Text>
          <TextInput
            style={styles.input}
            value={formData.type}
            onChangeText={(text) => setFormData({ ...formData, type: text })}
            placeholder="Enter accessory type"
          />

          <Text style={styles.label}>Brand *</Text>
          <TextInput
            style={styles.input}
            value={formData.brand}
            onChangeText={(text) => setFormData({ ...formData, brand: text })}
            placeholder="Enter brand"
          />

          <Text style={styles.label}>Model *</Text>
          <TextInput
            style={styles.input}
            value={formData.model}
            onChangeText={(text) => setFormData({ ...formData, model: text })}
            placeholder="Enter model"
          />

          <Text style={styles.label}>Quantity *</Text>
          <TextInput
            style={styles.input}
            value={formData.quantity}
            onChangeText={(text) => setFormData({ ...formData, quantity: text })}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Purchase Price *</Text>
          <TextInput
            style={styles.input}
            value={formData.purchase_price}
            onChangeText={(text) => setFormData({ ...formData, purchase_price: text })}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Distributor Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.distributor_name}
            onChangeText={(text) => setFormData({ ...formData, distributor_name: text })}
          />

          <Text style={styles.label}>Distributor Number</Text>
          <TextInput
            style={styles.input}
            value={formData.distributor_number}
            onChangeText={(text) => setFormData({ ...formData, distributor_number: text })}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Distributor Address</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.distributor_address}
            onChangeText={(text) => setFormData({ ...formData, distributor_address: text })}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Add Accessories</Text>}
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