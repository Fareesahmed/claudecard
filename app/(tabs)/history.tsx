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
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/components/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Store,
  Receipt,
  UserPlus,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

interface Transaction {
  id: string;
  bill_amount: number;
  points_earned: number;
  points_spent: number;
  notes: string | null;
  created_at: string;
  tenant_name: string;
}

export default function HistoryScreen() {
  const { session } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const router = useRouter();

  const fetchTransactions = async () => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select(
          `
          id,
          bill_amount,
          points_earned,
          points_spent,
          notes,
          created_at,
          tenants (
            name
          )
        `
        )
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped: Transaction[] = data.map((t: any) => ({
          id: t.id,
          bill_amount: t.bill_amount,
          points_earned: t.points_earned,
          points_spent: t.points_spent,
          notes: t.notes,
          created_at: t.created_at,
          tenant_name: t.tenants?.name || 'Unknown Brand',
        }));

        setTransactions(mapped);
      }
    } catch (error: any) {
      console.error('Error fetching transactions:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [session]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const groupTransactionsByDate = () => {
    const groups: { [key: string]: Transaction[] } = {};

    transactions.forEach((transaction) => {
      const dateKey = formatDate(transaction.created_at);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(transaction);
    });

    return Object.entries(groups);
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
          <Text style={styles.headerTitle}>Transaction History</Text>
          <Text style={styles.headerSubtitle}>Your purchase history</Text>
        </View>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        >
          <View style={styles.guestCard}>
            <View style={styles.guestIconContainer}>
              <UserPlus size={48} color="#6366f1" />
            </View>
            <Text style={styles.guestTitle}>Sign in to view your history</Text>
            <Text style={styles.guestDescription}>
              Create an account or sign in to track all your transactions and rewards history.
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

  const groupedTransactions = groupTransactionsByDate();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.headerTitle}>Transaction History</Text>
        <Text style={styles.headerSubtitle}>
          {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Receipt color="#9ca3af" size={64} />
            <Text style={styles.emptyTitle}>No Transactions Yet</Text>
            <Text style={styles.emptyText}>
              Your transaction history will appear here once you start earning or
              spending points
            </Text>
          </View>
        ) : (
          groupedTransactions.map(([dateKey, dateTransactions]) => (
            <View key={dateKey} style={styles.dateGroup}>
              <View style={styles.dateHeader}>
                <Calendar color="#6b7280" size={16} />
                <Text style={styles.dateLabel}>{dateKey}</Text>
              </View>

              {dateTransactions.map((transaction) => {
                const isEarned = transaction.points_earned > 0;
                const netPoints = transaction.points_earned - transaction.points_spent;

                return (
                  <View key={transaction.id} style={styles.transactionCard}>
                    <View style={styles.transactionIcon}>
                      {isEarned ? (
                        <View style={styles.earnedIconContainer}>
                          <ArrowDownRight color="#10b981" size={20} />
                        </View>
                      ) : (
                        <View style={styles.spentIconContainer}>
                          <ArrowUpRight color="#ef4444" size={20} />
                        </View>
                      )}
                    </View>

                    <View style={styles.transactionDetails}>
                      <View style={styles.transactionHeader}>
                        <View style={styles.brandInfo}>
                          <Store color="#6b7280" size={14} />
                          <Text style={styles.brandName}>
                            {transaction.tenant_name}
                          </Text>
                        </View>
                        <Text style={styles.transactionTime}>
                          {formatTime(transaction.created_at)}
                        </Text>
                      </View>

                      <View style={styles.transactionAmount}>
                        <Text style={styles.billAmount}>
                          ${transaction.bill_amount.toFixed(2)}
                        </Text>
                        <View
                          style={[
                            styles.pointsBadge,
                            isEarned
                              ? styles.earnedBadge
                              : styles.spentBadge,
                          ]}
                        >
                          <Text
                            style={[
                              styles.pointsText,
                              isEarned
                                ? styles.earnedText
                                : styles.spentText,
                            ]}
                          >
                            {isEarned ? '+' : '-'}
                            {Math.abs(netPoints)} pts
                          </Text>
                        </View>
                      </View>

                      {transaction.notes && (
                        <Text style={styles.notes}>{transaction.notes}</Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          ))
        )}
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionIcon: {
    marginRight: 12,
  },
  earnedIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 6,
  },
  transactionTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  transactionAmount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billAmount: {
    fontSize: 14,
    color: '#6b7280',
  },
  pointsBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  earnedBadge: {
    backgroundColor: '#d1fae5',
  },
  spentBadge: {
    backgroundColor: '#fee2e2',
  },
  pointsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  earnedText: {
    color: '#10b981',
  },
  spentText: {
    color: '#ef4444',
  },
  notes: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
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
