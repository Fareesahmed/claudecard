import { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase, UserProfile, Transaction } from '@/lib/supabase';
import { AuthContext } from '@/components/AuthContext';
import { TrendingUp, ArrowUpRight, ArrowDownRight, QrCode, Coins, History, DollarSign } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';
import { useRouter } from 'expo-router';
import { pointsToMoney, formatMoney } from '@/lib/pointsUtils';

export default function DashboardScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [conversionRate, setConversionRate] = useState({ points: 100, value: '1.00', currency: 'USD' });
  const { session } = useContext(AuthContext);
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const router = useRouter();

  const fetchData = async () => {
    if (!session?.user?.email) {
      setLoading(false);
      return;
    }

    try {
      const { data: settings } = await supabase
        .from('settings')
        .select('redemption_points, redemption_value, currency')
        .limit(1)
        .maybeSingle();

      if (settings) {
        setConversionRate({
          points: settings.redemption_points || 100,
          value: settings.redemption_value || '1.00',
          currency: settings.currency || 'USD',
        });
      }

      const { data: profileData, error: profileError } = await supabase
        .from('user_profile_view')
        .select('*')
        .eq('email', session.user.email)
        .maybeSingle();

      if (profileError) throw profileError;
      setProfile(profileData);

      if (profileData) {
        const { data: transactionsData, error: transactionsError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', profileData.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (transactionsError) throw transactionsError;
        setTransactions(transactionsData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [session]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.welcomeTitle}>Welcome to Loyale Card</Text>
        <Text style={styles.welcomeSubtitle}>Please sign in to view your dashboard</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.greeting}>Hello, {profile?.name?.split(' ')[0] || 'Guest'}</Text>
        <Text style={styles.subtitle}>Here's your loyalty status</Text>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >

        <View style={styles.pointsCard}>
          <View style={styles.pointsContent}>
            <TrendingUp size={32} color="#fff" />
            <View style={styles.pointsInfo}>
              <Text style={styles.pointsLabel}>Available Points</Text>
              <Text style={styles.pointsValue}>{profile?.points || 0}</Text>
              <View style={styles.savingsRow}>
                <DollarSign color="rgba(255, 255, 255, 0.9)" size={14} />
                <Text style={styles.savingsText}>
                  {formatMoney(pointsToMoney(profile?.points || 0, conversionRate.points, conversionRate.value), conversionRate.currency)} saved
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/points')}
          >
            <Coins size={24} color="#6366f1" />
            <Text style={styles.actionButtonText}>Point Balance</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/history')}
          >
            <History size={24} color="#6366f1" />
            <Text style={styles.actionButtonText}>Transaction History</Text>
          </TouchableOpacity>
        </View>

        {profile?.qr_secret && (
          <View style={styles.qrCard}>
            <View style={styles.qrHeader}>
              <QrCode size={20} color="#6366f1" />
              <Text style={styles.qrTitle}>Your Loyalty Card</Text>
            </View>
            <Text style={styles.qrSubtitle}>Scan at checkout to earn points</Text>
            <View style={styles.qrCodeContainer}>
              <QRCode value={profile.qr_secret} size={200} />
            </View>
            <View style={styles.qrValueContainer}>
              <Text style={styles.qrValueLabel}>QR Value (copy this):</Text>
              <Text style={styles.qrValueText} selectable>{profile.qr_secret}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>

          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No recent transactions</Text>
              <Text style={styles.emptySubtext}>Your activity will appear here</Text>
            </View>
          ) : (
            transactions.map((transaction) => {
              const isEarned = transaction.points_earned > 0;
              const points = isEarned ? transaction.points_earned : transaction.points_spent;
              return (
                <View key={transaction.id} style={styles.transactionCard}>
                  <View style={styles.transactionLeft}>
                    <View
                      style={[
                        styles.transactionIcon,
                        isEarned ? styles.earnedBg : styles.redeemedBg,
                      ]}
                    >
                      {isEarned ? (
                        <ArrowUpRight size={16} color="#10b981" />
                      ) : (
                        <ArrowDownRight size={16} color="#ef4444" />
                      )}
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionMerchant}>
                        {transaction.notes || 'Transaction'}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.transactionPoints,
                      isEarned ? styles.earned : styles.redeemed,
                    ]}
                  >
                    {isEarned ? '+' : '-'}
                    {points}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  greeting: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  pointsCard: {
    marginTop: 20,
    marginBottom: 16,
    padding: 24,
    backgroundColor: '#6366f1',
    borderRadius: 20,
  },
  pointsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  pointsInfo: {
    flex: 1,
  },
  pointsLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 40,
    fontWeight: '700',
    color: '#fff',
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  savingsText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  tierCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  tierBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tierInfo: {
    flex: 1,
  },
  tierLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  tierName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  qrCard: {
    marginBottom: 24,
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
  },
  qrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  qrTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  qrSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 24,
  },
  qrCodeContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  memberId: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  qrValueContainer: {
    width: '100%',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  qrValueLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  qrValueText: {
    fontSize: 14,
    color: '#1f2937',
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 16,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  earnedBg: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  redeemedBg: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionMerchant: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 13,
    color: '#9ca3af',
  },
  transactionPoints: {
    fontSize: 16,
    fontWeight: '700',
  },
  earned: {
    color: '#10b981',
  },
  redeemed: {
    color: '#ef4444',
  },
});
