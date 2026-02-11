'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const { user, userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (userRole?.role === 'super_admin') {
        router.replace('/super-admin');
      } else {
        router.replace('/tenant-admin');
      }
    }
  }, [user, userRole, loading, router]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontSize: '18px' }}>
      <div>Loading...</div>
    </div>
  );
}
