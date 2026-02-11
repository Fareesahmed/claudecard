'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Gift, QrCode, BarChart3, Settings, LogOut, Store, Clock } from 'lucide-react';

export default function TenantAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { signOut, user, userRole, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [subscription, setSubscription] = useState<any>(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRewards: 0,
    totalTransactions: 0,
  });

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (userRole?.tenant_id) {
      fetchSubscription();
      fetchStats();
    }
  }, [userRole]);

  async function fetchSubscription() {
    const { data } = await supabase
      .from('tenant_subscriptions')
      .select('*, subscription_plans(*)')
      .eq('tenant_id', userRole?.tenant_id)
      .maybeSingle();

    setSubscription(data);
  }

  async function fetchStats() {
    const [usersData, rewardsData, transactionsData] = await Promise.all([
      supabase
        .from('tenant_user_balances')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', userRole?.tenant_id),
      supabase
        .from('rewards')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', userRole?.tenant_id),
      supabase
        .from('transactions')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', userRole?.tenant_id),
    ]);

    setStats({
      totalUsers: usersData.count || 0,
      totalRewards: rewardsData.count || 0,
      totalTransactions: transactionsData.count || 0,
    });
  }

  const daysLeft = subscription
    ? Math.ceil(
        (new Date(subscription.trial_end_date).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  if (loading || !user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontSize: '18px' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <Store size={32} color="#007AFF" />
          <h2 style={styles.sidebarTitle}>Admin Panel</h2>
        </div>

        {subscription?.status === 'trial' && (
          <div style={styles.trialBanner}>
            <Clock size={16} />
            <span style={styles.trialText}>
              {daysLeft} days left in trial
            </span>
          </div>
        )}

        <nav style={styles.nav}>
          <Link
            href="/tenant-admin/rewards"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('rewards') ? styles.navItemActive : {}),
            }}
          >
            <Gift size={20} />
            <span>Rewards</span>
          </Link>

          <Link
            href="/tenant-admin/scan"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('scan') ? styles.navItemActive : {}),
            }}
          >
            <QrCode size={20} />
            <span>Scan QR Code</span>
          </Link>

          <Link
            href="/tenant-admin/analytics"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('analytics') ? styles.navItemActive : {}),
            }}
          >
            <BarChart3 size={20} />
            <span>Analytics</span>
          </Link>

          <Link
            href="/tenant-admin/settings"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('settings') ? styles.navItemActive : {}),
            }}
          >
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </nav>

        <button onClick={signOut} style={styles.logoutButton}>
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </aside>

      <main style={styles.main}>
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <Gift size={24} color="#007AFF" />
            </div>
            <div>
              <p style={styles.statLabel}>Total Rewards</p>
              <p style={styles.statValue}>{stats.totalRewards}</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <QrCode size={24} color="#34C759" />
            </div>
            <div>
              <p style={styles.statLabel}>Total Users</p>
              <p style={styles.statValue}>{stats.totalUsers}</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <BarChart3 size={24} color="#FF9500" />
            </div>
            <div>
              <p style={styles.statLabel}>Transactions</p>
              <p style={styles.statValue}>{stats.totalTransactions}</p>
            </div>
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    minHeight: '100vh',
  },
  sidebar: {
    width: '260px',
    background: 'white',
    borderRight: '1px solid #e5e5ea',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  sidebarTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1d1d1f',
  },
  trialBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    background: '#FFF3CD',
    borderRadius: '10px',
    marginBottom: '24px',
  },
  trialText: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#856404',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '500',
    color: '#1d1d1f',
    transition: 'all 0.2s',
  },
  navItemActive: {
    background: '#007AFF',
    color: 'white',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '500',
    color: '#ff3b30',
    background: 'transparent',
    transition: 'all 0.2s',
  },
  main: {
    flex: 1,
    padding: '32px',
    overflow: 'auto',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  statIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    background: '#f5f5f7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '14px',
    color: '#6e6e73',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1d1d1f',
  },
};
