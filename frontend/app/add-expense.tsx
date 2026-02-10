import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

const expenseTypes = ['Tea', 'Water', 'HomeExpense', 'Rent', 'LightBill', 'ShopExpense', 'Other'];

export default function AddExpense() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type_of_expense: '',
    expense_details: '',
    expense_amount: '',
    notes: '',
  });

  const handleSubmit = async () => {
    if (!formData.type_of_expense || !formData.expense_amount) {
      Alert.alert('Error', 'Please fill all required fields marked with *');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        expense_amount: parseFloat(formData.expense_amount),
      };

      await api.post('/api/expenses', payload);
      Alert.alert('Success', 'Expense added successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add expense');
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
        <Text style={styles.title}>Add Expense</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>Type of Expense *</Text>
          <Text style={styles.hint}>Tea, Water, HomeExpense, Rent, LightBill, ShopExpense, Other</Text>
          <TextInput style={styles.input} value={formData.type_of_expense} onChangeText={(text) => setFormData({ ...formData, type_of_expense: text })} placeholder="Enter expense type" />

          <Text style={styles.label}>Expense Amount *</Text>
          <TextInput style={styles.input} value={formData.expense_amount} onChangeText={(text) => setFormData({ ...formData, expense_amount: text })} keyboardType="numeric" placeholder="Enter amount" />

          <Text style={styles.label}>Expense Details</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.expense_details} onChangeText={(text) => setFormData({ ...formData, expense_details: text })} multiline numberOfLines={3} placeholder="Describe the expense" />

          <Text style={styles.label}>Notes</Text>
          <TextInput style={[styles.input, styles.textArea]} value={formData.notes} onChangeText={(text) => setFormData({ ...formData, notes: text })} multiline numberOfLines={3} placeholder="Additional notes" />

          <TouchableOpacity style={[styles.submitButton, loading && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Add Expense</Text>}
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
  hint: { fontSize: 12, color: Colors.textSecondary, marginBottom: 8, fontStyle: 'italic' },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, fontSize: 16, color: Colors.text },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 32 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});