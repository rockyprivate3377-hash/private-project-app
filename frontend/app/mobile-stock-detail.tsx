import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function MobileStockDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [stock, setStock] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const response = await api.get(`/api/mobile-stock/${id}`);
      setStock(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load stock details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Stock',
      'Are you sure you want to delete this stock item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await api.delete(`/api/mobile-stock/${id}`);
              Alert.alert('Success', 'Stock deleted successfully');
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.detail || 'Failed to delete');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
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

  if (!stock) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Stock not found</Text>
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
        <Text style={styles.title}>Stock Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => router.push(`/edit-mobile-stock?id=${id}`)} style={styles.iconButton}>
            <Ionicons name="create" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.iconButton} disabled={deleting}>
            {deleting ? (
              <ActivityIndicator size="small" color={Colors.error} />
            ) : (
              <Ionicons name="trash" size={24} color={Colors.error} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.iconHeader}>
            <Ionicons name="phone-portrait" size={48} color={Colors.primary} />
          </View>

          <Text style={styles.mainTitle}>{stock.brand} {stock.model}</Text>
          <Text style={styles.subtitle}>{stock.phone_type}</Text>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Serial Number</Text>
            <Text style={styles.value}>{stock.serial_number}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.label}>RAM</Text>
            <Text style={styles.value}>{stock.ram}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.label}>ROM</Text>
            <Text style={styles.value}>{stock.rom}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.label}>Quantity</Text>
            <Text style={[styles.value, styles.quantityValue]}>{stock.quantity}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Purchase Price</Text>
            <Text style={[styles.value, styles.priceValue]}>₹{stock.purchase_price}</Text>
          </View>

          {stock.mop && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>MOP</Text>
              <Text style={[styles.value, styles.priceValue]}>₹{stock.mop}</Text>
            </View>
          )}

          {stock.description && (
            <>
              <View style={styles.divider} />
              <Text style={styles.label}>Description</Text>
              <Text style={styles.descriptionText}>{stock.description}</Text>
            </>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Distributor Information</Text>

          <View style={styles.detailRow}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{stock.distributor_name}</Text>
          </View>

          {stock.distributor_number && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Number</Text>
              <Text style={styles.value}>{stock.distributor_number}</Text>
            </View>
          )}

          {stock.distributor_address && (
            <>
              <Text style={styles.label}>Address</Text>
              <Text style={styles.descriptionText}>{stock.distributor_address}</Text>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: Colors.text, flex: 1, marginLeft: 12 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: { padding: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, color: Colors.textSecondary },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 20 },
  iconHeader: { alignItems: 'center', marginBottom: 16 },
  mainTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 16 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  label: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  value: { fontSize: 16, color: Colors.text, fontWeight: '500' },
  quantityValue: { color: Colors.primary, fontSize: 18, fontWeight: 'bold' },
  priceValue: { color: Colors.success, fontSize: 18, fontWeight: 'bold' },
  descriptionText: { fontSize: 14, color: Colors.text, lineHeight: 20, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 12 },
});