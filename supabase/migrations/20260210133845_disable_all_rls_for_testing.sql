/*
  # Disable RLS for Testing

  1. Purpose
    - Disable Row Level Security on all tables for Replit testing environment
    - This allows unrestricted access to all data during development

  2. Changes
    - Disable RLS on brands table
    - Disable RLS on flutter table
    - Disable RLS on user_extras table
    - Disable RLS on tenants table
    - Disable RLS on tenant_user_balances table
    - Disable RLS on transactions table
    - Disable RLS on notifications table
    - Disable RLS on user_notifications table
    - Disable RLS on subscription_plans table
    - Disable RLS on tenant_subscriptions table
    - Disable RLS on user_roles table
    - Disable RLS on rewards table

  3. Security
    - ⚠️ WARNING: This is ONLY for testing purposes
    - ⚠️ DO NOT deploy this configuration to production
    - ⚠️ Re-enable RLS before going live with proper policies

  4. Important Notes
    - All data becomes publicly accessible with valid auth
    - Remove this migration and restore RLS policies before production deployment
*/

-- Disable RLS on brands
ALTER TABLE public.brands DISABLE ROW LEVEL SECURITY;

-- Disable RLS on flutter (user profiles)
ALTER TABLE public.flutter DISABLE ROW LEVEL SECURITY;

-- Disable RLS on user_extras (QR codes and points)
ALTER TABLE public.user_extras DISABLE ROW LEVEL SECURITY;

-- Disable RLS on tenants
ALTER TABLE public.tenants DISABLE ROW LEVEL SECURITY;

-- Disable RLS on tenant_user_balances
ALTER TABLE public.tenant_user_balances DISABLE ROW LEVEL SECURITY;

-- Disable RLS on transactions
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;

-- Disable RLS on notifications
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;

-- Disable RLS on user_notifications
ALTER TABLE public.user_notifications DISABLE ROW LEVEL SECURITY;

-- Disable RLS on subscription_plans
ALTER TABLE public.subscription_plans DISABLE ROW LEVEL SECURITY;

-- Disable RLS on tenant_subscriptions
ALTER TABLE public.tenant_subscriptions DISABLE ROW LEVEL SECURITY;

-- Disable RLS on user_roles
ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;

-- Disable RLS on rewards
ALTER TABLE public.rewards DISABLE ROW LEVEL SECURITY;
