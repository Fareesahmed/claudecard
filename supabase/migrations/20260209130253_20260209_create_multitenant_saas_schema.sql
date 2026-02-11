/*
  # Multi-Tenant SaaS Schema with Subscriptions

  1. New Tables
    - `subscription_plans` - Available subscription plans
      - `id` (uuid, primary key)
      - `name` (text) - Plan name (Free Trial, Basic, Premium, Enterprise)
      - `price_monthly` (decimal) - Monthly price
      - `price_yearly` (decimal) - Yearly price
      - `max_users` (integer) - Maximum users allowed
      - `max_transactions_monthly` (integer) - Transaction limit per month
      - `features` (jsonb) - Plan features as JSON
      - `is_active` (boolean)
      - `created_at` (timestamptz)
    
    - `tenant_subscriptions` - Tenant subscription records
      - `id` (uuid, primary key)
      - `tenant_id` (uuid, FK to tenants)
      - `plan_id` (uuid, FK to subscription_plans)
      - `status` (text) - trial, active, expired, cancelled
      - `trial_start_date` (timestamptz) - Trial start date
      - `trial_end_date` (timestamptz) - Trial end date (15 days)
      - `subscription_start_date` (timestamptz)
      - `subscription_end_date` (timestamptz)
      - `auto_renew` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `user_roles` - User role assignments
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `tenant_id` (uuid, FK to tenants, nullable for super admin)
      - `role` (text) - super_admin, tenant_admin, tenant_staff
      - `created_at` (timestamptz)
    
    - `rewards` - Tenant-specific rewards
      - `id` (uuid, primary key)
      - `tenant_id` (uuid, FK to tenants)
      - `title` (text) - Reward title
      - `description` (text) - Reward description
      - `points_required` (integer) - Points needed to redeem
      - `value` (decimal) - Monetary value
      - `icon_name` (text) - Icon identifier
      - `image_url` (text) - Reward image
      - `stock_quantity` (integer) - Available quantity
      - `is_active` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Modifications
    - Update tenants table with subscription fields
    - Add trigger to create trial subscription on tenant signup

  3. Security
    - Enable RLS on all new tables
    - Super admin can access all data
    - Tenant admins can only access their tenant data
    - Proper policies for each role
*/

-- Create subscription plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price_monthly decimal(10,2) NOT NULL DEFAULT 0,
  price_yearly decimal(10,2) NOT NULL DEFAULT 0,
  max_users integer DEFAULT -1,
  max_transactions_monthly integer DEFAULT -1,
  features jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create tenant subscriptions table
CREATE TABLE IF NOT EXISTS tenant_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES subscription_plans(id),
  status text NOT NULL DEFAULT 'trial',
  trial_start_date timestamptz DEFAULT now(),
  trial_end_date timestamptz DEFAULT now() + interval '15 days',
  subscription_start_date timestamptz,
  subscription_end_date timestamptz,
  auto_renew boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('trial', 'active', 'expired', 'cancelled'))
);

-- Create user roles table
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  role text NOT NULL,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_role CHECK (role IN ('super_admin', 'tenant_admin', 'tenant_staff')),
  CONSTRAINT unique_user_tenant_role UNIQUE (user_id, tenant_id, role)
);

-- Create rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  points_required integer NOT NULL DEFAULT 0,
  value decimal(10,2) DEFAULT 0,
  icon_name text DEFAULT 'gift',
  image_url text,
  stock_quantity integer DEFAULT -1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans
CREATE POLICY "Anyone can view active subscription plans"
  ON subscription_plans FOR SELECT
  USING (is_active = true);

CREATE POLICY "Super admin can manage subscription plans"
  ON subscription_plans FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'super_admin'
    )
  );

-- RLS Policies for tenant_subscriptions
CREATE POLICY "Tenant admins can view own subscription"
  ON tenant_subscriptions FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles
      WHERE user_id = auth.uid()
      AND role IN ('tenant_admin', 'tenant_staff')
    )
    OR EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'super_admin'
    )
  );

CREATE POLICY "Super admin can manage all subscriptions"
  ON tenant_subscriptions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- RLS Policies for user_roles
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = auth.uid()
      AND ur.role = 'super_admin'
    )
  );

CREATE POLICY "Super admin can manage all roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- RLS Policies for rewards
CREATE POLICY "Anyone can view active rewards"
  ON rewards FOR SELECT
  USING (is_active = true);

CREATE POLICY "Tenant admins can manage own rewards"
  ON rewards FOR ALL
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles
      WHERE user_id = auth.uid()
      AND role IN ('tenant_admin', 'tenant_staff')
    )
    OR EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- Function to automatically create trial subscription for new tenants
CREATE OR REPLACE FUNCTION create_trial_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO tenant_subscriptions (tenant_id, status, trial_start_date, trial_end_date)
  VALUES (
    NEW.id,
    'trial',
    now(),
    now() + interval '15 days'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create trial subscription on tenant creation
DROP TRIGGER IF EXISTS on_tenant_created ON tenants;
CREATE TRIGGER on_tenant_created
  AFTER INSERT ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION create_trial_subscription();

-- Insert default subscription plans
INSERT INTO subscription_plans (name, price_monthly, price_yearly, max_users, max_transactions_monthly, features) VALUES
  ('Free Trial', 0, 0, 5, 100, '{"qr_scanning": true, "basic_rewards": true, "analytics": false}'::jsonb),
  ('Basic', 29.99, 299.99, 25, 1000, '{"qr_scanning": true, "basic_rewards": true, "analytics": true, "email_support": true}'::jsonb),
  ('Premium', 99.99, 999.99, 100, 10000, '{"qr_scanning": true, "advanced_rewards": true, "analytics": true, "priority_support": true, "custom_branding": true}'::jsonb),
  ('Enterprise', 299.99, 2999.99, -1, -1, '{"qr_scanning": true, "advanced_rewards": true, "analytics": true, "dedicated_support": true, "custom_branding": true, "api_access": true}'::jsonb)
ON CONFLICT DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_tenant_subscriptions_tenant ON tenant_subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_subscriptions_status ON tenant_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_tenant ON user_roles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rewards_tenant ON rewards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rewards_active ON rewards(is_active);