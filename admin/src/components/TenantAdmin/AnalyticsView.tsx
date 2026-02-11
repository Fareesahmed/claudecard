import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { TrendingUp, Users, Gift, Activity } from 'lucide-react';

export default function AnalyticsView() {
  const { userRole } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPoints: 0,
    totalRedemptions: 0,
    activeUsers: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userRole?.tenant_id) {
      fetchAnalytics();
    }
  }, [userRole]);

  async function fetchAnalytics() {
    try {
      const [usersData, pointsData, redemptionsData, transactionsData] = await Promise.all([
        supabase
          .from('tenant_user_balances')
          .select('*', { count: 'exact' })
          .eq('tenant_id', userRole?.tenant_id),
        supabase
          .from('tenant_user_balances')
          .select('points')
          .eq('tenant_id', userRole?.tenant_id),
        supabase
          .from('transactions')
          .select('*', { count: 'exact' })
          .eq('tenant_id', userRole?.tenant_id)
          .eq('type', 'redeem'),
        supabase
          .from('transactions')
          .select('*, user_extras(full_name)')
          .eq('tenant_id', userRole?.tenant_id)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

      const totalPoints = pointsData.data?.reduce((sum, b) => sum + (b.points || 0), 0) || 0;
      const activeUsers = usersData.data?.filter((u) => u.points > 0).length || 0;

      setStats({
        totalUsers: usersData.count || 0,
        totalPoints,
        totalRedemptions: redemptionsData.count || 0,
        activeUsers,
      });

      setRecentTransactions(transactionsData.data || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div style={styles.loading}>Loading analytics...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Analytics</h2>
        <p style={styles.subtitle}>Monitor your loyalty program performance</p>
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Users size={28} color="#007AFF" />
          </div>
          <div>
            <p style={styles.statLabel}>Total Users</p>
            <p style={styles.statValue}>{stats.totalUsers}</p>
            <p style={styles.statSubtext}>{stats.activeUsers} active</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <TrendingUp size={28} color="#34C759" />
          </div>
          <div>
            <p style={styles.statLabel}>Total Points Issued</p>
            <p style={styles.statValue}>{stats.totalPoints.toLocaleString()}</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Gift size={28} color="#FF9500" />
          </div>
          <div>
            <p style={styles.statLabel}>Redemptions</p>
            <p style={styles.statValue}>{stats.totalRedemptions}</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Activity size={28} color="#AF52DE" />
          </div>
          <div>
            <p style={styles.statLabel}>Engagement Rate</p>
            <p style={styles.statValue}>
              {stats.totalUsers > 0
                ? ((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)
                : 0}
              %
            </p>
          </div>
        </div>
      </div>

      <div style={styles.transactionsCard}>
        <h3 style={styles.cardTitle}>Recent Transactions</h3>

        <div style={styles.transactionsList}>
          {recentTransactions.length > 0 ? (
            recentTransactions.map((tx) => (
              <div key={tx.id} style={styles.transactionItem}>
                <div style={styles.transactionInfo}>
                  <p style={styles.transactionUser}>
                    {tx.user_extras?.full_name || 'Unknown User'}
                  </p>
                  <p style={styles.transactionDescription}>{tx.description}</p>
                </div>
                <div style={styles.transactionDetails}>
                  <span
                    style={{
                      ...styles.transactionPoints,
                      color: tx.type === 'earn' ? '#34C759' : '#FF3B30',
                    }}
                  >
                    {tx.type === 'earn' ? '+' : '-'}
                    {tx.points} pts
                  </span>
                  <span style={styles.transactionDate}>
                    {new Date(tx.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p style={styles.emptyState}>No transactions yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '0',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#6e6e73',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1d1d1f',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6e6e73',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    display: 'flex',
    gap: '16px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  statIcon: {
    width: '60px',
    height: '60px',
    borderRadius: '12px',
    background: '#f5f5f7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statLabel: {
    fontSize: '13px',
    color: '#6e6e73',
    marginBottom: '8px',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1d1d1f',
    lineHeight: '1',
  },
  statSubtext: {
    fontSize: '13px',
    color: '#6e6e73',
    marginTop: '4px',
  },
  transactionsCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '24px',
  },
  transactionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  transactionItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: '#f5f5f7',
    borderRadius: '12px',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionUser: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '4px',
  },
  transactionDescription: {
    fontSize: '13px',
    color: '#6e6e73',
  },
  transactionDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '4px',
  },
  transactionPoints: {
    fontSize: '16px',
    fontWeight: '700',
  },
  transactionDate: {
    fontSize: '12px',
    color: '#6e6e73',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '15px',
    color: '#6e6e73',
  },
};
