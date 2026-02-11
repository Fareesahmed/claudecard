import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Building2, Calendar, CheckCircle, XCircle } from 'lucide-react';

interface Tenant {
  id: string;
  business_name: string;
  created_at: string;
  subscription: {
    status: string;
    trial_end_date: string;
    subscription_plans: {
      name: string;
    };
  };
}

export default function TenantsView() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTenants();
  }, []);

  async function fetchTenants() {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          id,
          business_name,
          created_at,
          tenant_subscriptions (
            status,
            trial_end_date,
            subscription_plans (
              name
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData = data?.map((tenant: any) => ({
        ...tenant,
        subscription: tenant.tenant_subscriptions?.[0] || null,
      })) || [];

      setTenants(formattedData);
    } catch (error) {
      console.error('Error fetching tenants:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div style={styles.loading}>Loading tenants...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>All Tenants</h2>
        <p style={styles.subtitle}>Manage all registered businesses</p>
      </div>

      <div style={styles.grid}>
        {tenants.map((tenant) => (
          <div key={tenant.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <Building2 size={24} color="#007AFF" />
              <div style={styles.cardHeaderText}>
                <h3 style={styles.cardTitle}>{tenant.business_name}</h3>
                <p style={styles.cardSubtitle}>
                  Created {new Date(tenant.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div style={styles.cardBody}>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Status</span>
                <div style={styles.statusBadge}>
                  {tenant.subscription?.status === 'active' ? (
                    <>
                      <CheckCircle size={16} color="#34C759" />
                      <span style={{ ...styles.statusText, color: '#34C759' }}>Active</span>
                    </>
                  ) : tenant.subscription?.status === 'trial' ? (
                    <>
                      <Calendar size={16} color="#FF9500" />
                      <span style={{ ...styles.statusText, color: '#FF9500' }}>Trial</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={16} color="#FF3B30" />
                      <span style={{ ...styles.statusText, color: '#FF3B30' }}>Expired</span>
                    </>
                  )}
                </div>
              </div>

              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Plan</span>
                <span style={styles.infoValue}>
                  {tenant.subscription?.subscription_plans?.name || 'No Plan'}
                </span>
              </div>

              {tenant.subscription?.status === 'trial' && (
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Trial Ends</span>
                  <span style={styles.infoValue}>
                    {new Date(tenant.subscription.trial_end_date).toLocaleDateString()}
                  </span>
                </div>
              )}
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  cardHeader: {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '1px solid #e5e5ea',
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '4px',
  },
  cardSubtitle: {
    fontSize: '13px',
    color: '#6e6e73',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: '14px',
    color: '#6e6e73',
  },
  infoValue: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1d1d1f',
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    background: '#f5f5f7',
    borderRadius: '8px',
  },
  statusText: {
    fontSize: '14px',
    fontWeight: '600',
  },
};
