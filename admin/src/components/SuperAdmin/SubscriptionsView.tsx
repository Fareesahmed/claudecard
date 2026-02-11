import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { CreditCard, TrendingUp } from 'lucide-react';

interface Subscription {
  id: string;
  status: string;
  trial_end_date: string;
  subscription_start_date: string;
  tenants: {
    business_name: string;
  };
  subscription_plans: {
    name: string;
    price_monthly: number;
  };
}

export default function SubscriptionsView() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  async function fetchSubscriptions() {
    try {
      const { data, error } = await supabase
        .from('tenant_subscriptions')
        .select(`
          id,
          status,
          trial_end_date,
          subscription_start_date,
          tenants (
            business_name
          ),
          subscription_plans (
            name,
            price_monthly
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData = data?.map((sub: any) => ({
        ...sub,
        tenants: Array.isArray(sub.tenants) ? sub.tenants[0] : sub.tenants,
        subscription_plans: Array.isArray(sub.subscription_plans) ? sub.subscription_plans[0] : sub.subscription_plans,
      })) || [];

      setSubscriptions(formattedData);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalRevenue = subscriptions
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => sum + (s.subscription_plans?.price_monthly || 0), 0);

  if (loading) {
    return <div style={styles.loading}>Loading subscriptions...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Subscriptions</h2>
        <p style={styles.subtitle}>Monitor all subscription plans</p>
      </div>

      <div style={styles.revenueCard}>
        <TrendingUp size={32} color="#34C759" />
        <div>
          <p style={styles.revenueLabel}>Monthly Recurring Revenue</p>
          <p style={styles.revenueValue}>${totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      <div style={styles.table}>
        <div style={styles.tableHeader}>
          <div style={styles.tableHeaderCell}>Business</div>
          <div style={styles.tableHeaderCell}>Plan</div>
          <div style={styles.tableHeaderCell}>Status</div>
          <div style={styles.tableHeaderCell}>Price</div>
          <div style={styles.tableHeaderCell}>Date</div>
        </div>

        {subscriptions.map((sub) => (
          <div key={sub.id} style={styles.tableRow}>
            <div style={styles.tableCell}>
              <CreditCard size={18} color="#007AFF" style={{ marginRight: '8px' }} />
              {sub.tenants?.business_name}
            </div>
            <div style={styles.tableCell}>{sub.subscription_plans?.name || 'N/A'}</div>
            <div style={styles.tableCell}>
              <span
                style={{
                  ...styles.badge,
                  ...(sub.status === 'active'
                    ? styles.badgeActive
                    : sub.status === 'trial'
                    ? styles.badgeTrial
                    : styles.badgeExpired),
                }}
              >
                {sub.status}
              </span>
            </div>
            <div style={styles.tableCell}>
              ${sub.subscription_plans?.price_monthly?.toFixed(2) || '0.00'}
            </div>
            <div style={styles.tableCell}>
              {sub.subscription_start_date
                ? new Date(sub.subscription_start_date).toLocaleDateString()
                : new Date(sub.trial_end_date).toLocaleDateString()}
            </div>
          </div>
        ))}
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
  revenueCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  revenueLabel: {
    fontSize: '14px',
    color: '#6e6e73',
    marginBottom: '8px',
  },
  revenueValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#34C759',
  },
  table: {
    background: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
    gap: '16px',
    padding: '16px 24px',
    background: '#f5f5f7',
    borderBottom: '1px solid #e5e5ea',
  },
  tableHeaderCell: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#6e6e73',
    textTransform: 'uppercase',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
    gap: '16px',
    padding: '20px 24px',
    borderBottom: '1px solid #e5e5ea',
    alignItems: 'center',
  },
  tableCell: {
    fontSize: '15px',
    color: '#1d1d1f',
    display: 'flex',
    alignItems: 'center',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  badgeActive: {
    background: '#D1F4E0',
    color: '#34C759',
  },
  badgeTrial: {
    background: '#FFE5B4',
    color: '#FF9500',
  },
  badgeExpired: {
    background: '#FFDBDB',
    color: '#FF3B30',
  },
};
