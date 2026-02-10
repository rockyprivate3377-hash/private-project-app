import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../contexts/AuthContext';

export default function TVStock() {
  const router = useRouter();
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStocks();
  }, []);

  const fetchStocks = async () => {
    try {
      const response = await api.get('/api/tv-stock');
      setStocks(response.data.stocks || []);
    } catch (error) {
      console.error('Error fetching stocks:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStocks();
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>TV Stock</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/add-tv-stock')}>
          <Ionicons name="add-circle" size={32} color={Colors.primary} />
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
          {stocks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="tv-outline" size={64} color={Colors.textSecondary} />
              <Text style={styles.emptyText}>No TV stock available</Text>
            </View>
          ) : (
            stocks.map((stock) => (
              <TouchableOpacity 
                key={stock.stock_id} 
                style={styles.card}
                onPress={() => router.push(`/tv-stock-detail?id=${stock.stock_id}`)}
                activeOpacity={0.7}
              >
                <View style={styles.cardHeader}>
                  <Ionicons name="tv" size={24} color={Colors.primary} />
                  <View style={styles.cardHeaderText}>
                    <Text style={styles.cardBrand}>{stock.display_size}&quot; TV</Text>
                    <Text style={styles.cardSerial}>{stock.resolution || 'N/A'}</Text>
                  </View>
                  <View style={styles.quantityBadge}>
                    <Text style={styles.quantityText}>{stock.quantity}</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.specRow}>
                    <Text style={styles.specLabel}>Price:</Text>
                    <Text style={styles.specValue}>₹{stock.purchase_price}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: Colors.text },
  addButton: { padding: 4 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 64 },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: 16 },
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardHeaderText: { flex: 1, marginLeft: 12 },
  cardBrand: { fontSize: 16, fontWeight: '600', color: Colors.text },
  cardSerial: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  quantityBadge: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 },
  quantityText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  cardBody: { gap: 8 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between' },
  specLabel: { fontSize: 14, color: Colors.textSecondary },
  specValue: { fontSize: 14, fontWeight: '600', color: Colors.text },
});