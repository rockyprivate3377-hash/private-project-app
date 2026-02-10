import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

interface DashboardCard {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
}

const dashboardCards: DashboardCard[] = [
  {
    id: '1',
    title: 'Mobile Sell',
    icon: 'phone-portrait',
    color: '#3b82f6',
    route: '/mobile-sell',
  },
  {
    id: '2',
    title: 'Mobile Stock',
    icon: 'cube',
    color: '#10b981',
    route: '/mobile-stock',
  },
  {
    id: '3',
    title: 'TV Sell',
    icon: 'tv',
    color: '#8b5cf6',
    route: '/tv-sell',
  },
  {
    id: '4',
    title: 'TV Stock',
    icon: 'albums',
    color: '#f59e0b',
    route: '/tv-stock',
  },
  {
    id: '5',
    title: 'Accessories Sell',
    icon: 'headset',
    color: '#ec4899',
    route: '/accessories-sell',
  },
  {
    id: '6',
    title: 'Accessories Stock',
    icon: 'basket',
    color: '#14b8a6',
    route: '/accessories-stock',
  },
  {
    id: '7',
    title: 'Second-Hand Sell',
    icon: 'repeat',
    color: '#f97316',
    route: '/secondhand-sell',
  },
  {
    id: '8',
    title: 'Second-Hand Stock',
    icon: 'file-tray',
    color: '#84cc16',
    route: '/secondhand-stock',
  },
  {
    id: '9',
    title: 'Repairs',
    icon: 'construct',
    color: '#ef4444',
    route: '/repairs',
  },
  {
    id: '10',
    title: 'Expenses',
    icon: 'wallet',
    color: '#6366f1',
    route: '/expenses',
  },
  {
    id: '11',
    title: 'Returns',
    icon: 'arrow-undo',
    color: '#dc2626',
    route: '/returns',
  },
  {
    id: '12',
    title: 'Enquiries',
    icon: 'help-circle',
    color: '#0ea5e9',
    route: '/enquiries',
  },
];

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome, {user?.full_name}!</Text>
          <Text style={styles.subtitleText}>Manage your mobile shop efficiently</Text>
        </View>

        <View style={styles.grid}>
          {dashboardCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[styles.card, { backgroundColor: card.color }]}
              onPress={() => router.push(card.route as any)}
              activeOpacity={0.7}
            >
              <View style={styles.cardIconContainer}>
                <Ionicons name={card.icon} size={32} color="#fff" />
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  welcomeSection: {
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  card: {
    width: cardWidth,
    aspectRatio: 1,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    lineHeight: 20,
  },
});
