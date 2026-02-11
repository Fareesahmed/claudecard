/*
  # Create Tenant User Balances Table

  ## Description
  Creates the tenant_user_balances table to track loyalty points for each customer
  at each business. This is the core table for the points tracking system.

  ## New Tables
  - `tenant_user_balances`
    - `id` (uuid, primary key) - Unique identifier
    - `tenant_id` (uuid, required) - References tenants table (the business)
    - `user_id` (uuid, required) - References flutter table (the customer)
    - `points` (integer, default 0) - Current point balance
    - `created_at` (timestamptz, default now()) - When balance was created
    - `updated_at` (timestamptz, default now()) - Last balance update

  ## Constraints
  - Unique constraint on (tenant_id, user_id) - One balance per customer per business
  - Foreign keys cascade on delete to maintain data integrity

  ## Security
  - Enable RLS on tenant_user_balances table
  - Business owners can view and manage balances for their tenant
  - Customers can view their own balances across all businesses
*/

-- Create the tenant_user_balances table
CREATE TABLE IF NOT EXISTS public.tenant_user_balances (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  user_id uuid NOT NULL,
  points integer NULL DEFAULT 0,
  created_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  CONSTRAINT tenant_user_balances_pkey PRIMARY KEY (id),
  CONSTRAINT tenant_user_balances_tenant_id_user_id_key UNIQUE (tenant_id, user_id),
  CONSTRAINT tenant_user_balances_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants (id) ON DELETE CASCADE,
  CONSTRAINT tenant_user_balances_user_id_fkey FOREIGN KEY (user_id) REFERENCES flutter (id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.tenant_user_balances ENABLE ROW LEVEL SECURITY;

-- Policy: Business owners can view balances for their tenant
CREATE POLICY "Tenant owners can view their balances"
  ON public.tenant_user_balances
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = tenant_user_balances.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Business owners can insert balances for their tenant
CREATE POLICY "Tenant owners can create balances"
  ON public.tenant_user_balances
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = tenant_user_balances.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Business owners can update balances for their tenant
CREATE POLICY "Tenant owners can update balances"
  ON public.tenant_user_balances
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = tenant_user_balances.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = tenant_user_balances.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Customers can view their own balances
CREATE POLICY "Users can view own balances"
  ON public.tenant_user_balances
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
