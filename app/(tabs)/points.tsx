import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/components/AuthContext';
import { supabase } from '@/lib/supabase';
import { Coins, TrendingUp, Store, UserPlus, DollarSign } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { pointsToMoney, formatMoney, getConversionRateText } from '@/lib/pointsUtils';

interface TenantBalance {
  tenant_id: string;
  tenant_name: string;
  points: number;
  last_transaction: string;
}

export default function PointsScreen() {
  const { session } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  const [tenantBalances, setTenantBalances] = useState<TenantBalance[]>([]);
  const [conversionRate, setConversionRate] = useState({ points: 100, value: '1.00', currency: 'USD' });
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const router = useRouter();

  const fetchBalances = async () => {
    if (!session?.user?.id) {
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

      const { data: balances, error } = await supabase
        .from('tenant_user_balances')
        .select(
          `
          points,
          tenant_id,
          tenants (
            name
          )
        `
        )
        .eq('user_id', session.user.id);

      if (error) throw error;

      if (balances) {
        const total = balances.reduce((sum, b) => sum + (b.points || 0), 0);
        setTotalPoints(total);

        const mapped: TenantBalance[] = balances.map((b: any) => ({
          tenant_id: b.tenant_id,
          tenant_name: b.tenants?.name || 'Unknown Brand',
          points: b.points || 0,
          last_transaction: '',
        }));

        setTenantBalances(mapped);
      }
    } catch (error: any) {
      console.error('Error fetching balances:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, [session]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBalances();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={styles.headerTitle}>My Points</Text>
          <Text style={styles.headerSubtitle}>Rewards across all brands</Text>
        </View>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        >
          <View style={styles.guestCard}>
            <View style={styles.guestIconContainer}>
              <UserPlus size={48} color="#6366f1" />
            </View>
            <Text style={styles.guestTitle}>Sign in to view your points</Text>
            <Text style={styles.guestDescription}>
              Create an account or sign in to start earning and tracking points across all partner brands.
            </Text>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => router.push('/auth/login')}
            >
              <Text style={styles.guestButtonText}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.guestButtonSecondary}
              onPress={() => router.push('/auth/signup')}
            >
              <Text style={styles.guestButtonSecondaryText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.headerTitle}>My Points</Text>
        <Text style={styles.headerSubtitle}>Rewards across all brands</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <LinearGradient
          colors={['#6366f1', '#8b5cf6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.totalCard}
        >
          <View style={styles.totalCardContent}>
            <View style={styles.totalCardIcon}>
              <Coins color="#fff" size={32} />
            </View>
            <View style={styles.totalCardText}>
              <Text style={styles.totalLabel}>Total Points</Text>
              <Text style={styles.totalAmount}>{totalPoints.toLocaleString()}</Text>
              <View style={styles.savingsRow}>
                <DollarSign color="rgba(255, 255, 255, 0.9)" size={16} />
                <Text style={styles.savingsText}>
                  {formatMoney(pointsToMoney(totalPoints, conversionRate.points, conversionRate.value), conversionRate.currency)} saved
                </Text>
              </View>
              <Text style={styles.conversionText}>
                {getConversionRateText(conversionRate.points, conversionRate.value)}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp color="#374151" size={20} />
            <Text style={styles.sectionTitle}>Points by Brand</Text>
          </View>

          {tenantBalances.length === 0 ? (
            <View style={styles.emptyState}>
              <Store color="#9ca3af" size={48} />
              <Text style={styles.emptyTitle}>No Points Yet</Text>
              <Text style={styles.emptyText}>
                Start shopping at partner brands to earn points
              </Text>
            </View>
          ) : (
            <View style={styles.balancesList}>
              {tenantBalances.map((balance) => (
                <TouchableOpacity
                  key={balance.tenant_id}
                  style={styles.balanceCard}
                  onPress={() => router.push(`/brands/${balance.tenant_id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.balanceCardLeft}>
                    <View style={styles.brandIcon}>
                      <Store color="#6366f1" size={20} />
                    </View>
                    <View style={styles.balanceInfo}>
                      <Text style={styles.brandName}>{balance.tenant_name}</Text>
                      <Text style={styles.balancePoints}>
                        {balance.points.toLocaleString()} points
                      </Text>
                      <Text style={styles.balanceMoney}>
                        {formatMoney(pointsToMoney(balance.points, conversionRate.points, conversionRate.value), conversionRate.currency)} value
                      </Text>
                    </View>
                  </View>
                  <View style={styles.pointsBadge}>
                    <Text style={styles.pointsBadgeText}>{balance.points}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  totalCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  totalCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalCardIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  totalCardText: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: '#fff',
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  savingsText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.95)',
  },
  conversionText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  balancesList: {
    gap: 12,
  },
  balanceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  balanceCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  balanceInfo: {
    flex: 1,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  balancePoints: {
    fontSize: 14,
    color: '#6b7280',
  },
  balanceMoney: {
    fontSize: 13,
    color: '#10b981',
    fontWeight: '600',
    marginTop: 2,
  },
  pointsBadge: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pointsBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  guestCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  guestIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  guestDescription: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  guestButton: {
    width: '100%',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  guestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  guestButtonSecondary: {
    width: '100%',
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  guestButtonSecondaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
});
