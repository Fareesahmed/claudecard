'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Users, CreditCard, Settings, LogOut, Building2 } from 'lucide-react';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { signOut, user, userRole, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalTenants: 0,
    activeTenants: 0,
    trialTenants: 0,
  });

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (userRole?.role !== 'super_admin') {
        router.replace('/');
      }
    }
  }, [user, userRole, loading, router]);

  useEffect(() => {
    if (user && userRole?.role === 'super_admin') {
      fetchStats();
    }
  }, [user, userRole]);

  async function fetchStats() {
    const { data: subscriptions } = await supabase
      .from('tenant_subscriptions')
      .select('status');

    if (subscriptions) {
      setStats({
        totalTenants: subscriptions.length,
        activeTenants: subscriptions.filter((s) => s.status === 'active').length,
        trialTenants: subscriptions.filter((s) => s.status === 'trial').length,
      });
    }
  }

  if (loading || !user || userRole?.role !== 'super_admin') {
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
          <Building2 size={32} color="#007AFF" />
          <h2 style={styles.sidebarTitle}>Super Admin</h2>
        </div>

        <nav style={styles.nav}>
          <Link
            href="/super-admin/tenants"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('tenants') ? styles.navItemActive : {}),
            }}
          >
            <Users size={20} />
            <span>Tenants</span>
          </Link>

          <Link
            href="/super-admin/subscriptions"
            style={{
              ...styles.navItem,
              ...(pathname?.includes('subscriptions') ? styles.navItemActive : {}),
            }}
          >
            <CreditCard size={20} />
            <span>Subscriptions</span>
          </Link>

          <Link
            href="/super-admin/settings"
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
              <Users size={24} color="#007AFF" />
            </div>
            <div>
              <p style={styles.statLabel}>Total Tenants</p>
              <p style={styles.statValue}>{stats.totalTenants}</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <CreditCard size={24} color="#34C759" />
            </div>
            <div>
              <p style={styles.statLabel}>Active Subscriptions</p>
              <p style={styles.statValue}>{stats.activeTenants}</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <Building2 size={24} color="#FF9500" />
            </div>
            <div>
              <p style={styles.statLabel}>Free Trials</p>
              <p style={styles.statValue}>{stats.trialTenants}</p>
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
    marginBottom: '32px',
  },
  sidebarTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1d1d1f',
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
