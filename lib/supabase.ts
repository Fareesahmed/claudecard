import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  tier: string | null;
  total_points: number | null;
  qr_code: string | null;
  created_at: string;
  updated_at: string | null;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  qr_secret: string;
  points: number;
};

export type Brand = {
  id: string;
  name: string;
  category: string;
  description: string;
  icon_name: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  tenant_id: string | null;
  bill_amount: number;
  points_earned: number;
  points_spent: number;
  notes: string | null;
  created_at: string;
};

export type BusinessDetails = {
  id: string;
  name: string;
  owner_id: string | null;
  subscription_status: string;
  created_at: string;
  is_suspended: boolean;
  is_hidden: boolean;
};

export type TenantUserBalance = {
  id: string;
  tenant_id: string;
  user_id: string;
  points: number;
  created_at: string;
  updated_at: string;
  tenant_name?: string;
  user_name?: string;
  user_email?: string;
};

export type Tenant = {
  id: string;
  name: string;
  owner_id: string | null;
  subscription_status: string;
  is_suspended: boolean;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
};
