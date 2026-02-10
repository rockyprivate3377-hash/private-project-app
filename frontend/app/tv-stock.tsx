import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Header } from '../components/Header';
import { Colors } from '../constants/Colors';
import { api } from '../services/api';

export default function TVStock() {
  const router = useRouter();
  const [stocks, setStocks] = useState<any[]>([]);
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
              <View key={stock.stock_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="tv" size={24} color={Colors.primary} />
                  <View style={styles.cardHeaderText}>
                    <Text style={styles.cardBrand}>{stock.display_size}" TV</Text>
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
              </View>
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
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  text: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: 16 },
  subtext: { fontSize: 14, color: Colors.textSecondary, marginTop: 8 },
});