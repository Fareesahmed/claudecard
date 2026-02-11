/*
  # Recreate Transactions Table and Balance Update Triggers

  ## Description
  Drops the old transactions table and recreates it with the correct schema
  for the multi-tenant loyalty system. Includes automatic triggers to update
  both legacy user_extras and new tenant_user_balances.

  ## Changes
  - Drop old transactions table (with brand_id, type, merchant, description)
  - Create new transactions table with tenant_id, bill_amount, points_earned/spent

  ## New Tables
  - `transactions`
    - `id` (uuid, primary key) - Unique transaction identifier
    - `user_id` (uuid, nullable) - References flutter table (the customer)
    - `tenant_id` (uuid, nullable) - References tenants table (the business)
    - `bill_amount` (numeric, required) - Purchase amount
    - `points_earned` (integer, required) - Points earned in this transaction
    - `points_spent` (integer, default 0) - Points redeemed in this transaction
    - `notes` (text, nullable) - Optional transaction notes
    - `created_at` (timestamptz, default now()) - Transaction timestamp

  ## Functions
  - `update_user_extras_balance()` - Updates legacy user_extras table balance
  - `update_tenant_user_balance()` - Updates tenant_user_balances table

  ## Triggers
  - `tr_update_points_on_transaction` - Runs after INSERT to update user_extras
  - `tr_update_tenant_balance` - Runs after INSERT to update tenant_user_balances

  ## Security
  - Enable RLS on transactions table
  - Business owners can create and view transactions for their tenant
  - Customers can view their own transaction history

  ## Important Notes
  - This migration will drop the existing transactions table
  - All existing transaction data will be lost
  - Only proceed if you're okay with losing old transaction records
*/

-- Drop the old transactions table
DROP TABLE IF EXISTS public.transactions CASCADE;

-- Create the new transactions table
CREATE TABLE public.transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NULL,
  bill_amount numeric NOT NULL,
  points_earned integer NOT NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  tenant_id uuid NULL,
  points_spent integer NULL DEFAULT 0,
  notes text NULL,
  CONSTRAINT transactions_pkey PRIMARY KEY (id),
  CONSTRAINT transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants (id),
  CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES flutter (id) ON DELETE CASCADE
);

-- Function: Update user_extras balance (legacy table)
CREATE OR REPLACE FUNCTION update_user_extras_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user_extras table with net points change
  UPDATE user_extras
  SET 
    points = COALESCE(points, 0) + NEW.points_earned - COALESCE(NEW.points_spent, 0),
    updated_at = now()
  WHERE user_id = NEW.user_id;

  -- If no row exists, insert one
  IF NOT FOUND THEN
    INSERT INTO user_extras (user_id, points, created_at, updated_at)
    VALUES (NEW.user_id, NEW.points_earned - COALESCE(NEW.points_spent, 0), now(), now());
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function: Update tenant_user_balances
CREATE OR REPLACE FUNCTION update_tenant_user_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the tenant_user_balances table with net points change
  UPDATE tenant_user_balances
  SET 
    points = COALESCE(points, 0) + NEW.points_earned - COALESCE(NEW.points_spent, 0),
    updated_at = now()
  WHERE tenant_id = NEW.tenant_id AND user_id = NEW.user_id;

  -- If no row exists, insert one
  IF NOT FOUND THEN
    INSERT INTO tenant_user_balances (tenant_id, user_id, points, created_at, updated_at)
    VALUES (NEW.tenant_id, NEW.user_id, NEW.points_earned - COALESCE(NEW.points_spent, 0), now(), now());
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update user_extras on transaction insert
CREATE TRIGGER tr_update_points_on_transaction
  AFTER INSERT ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_extras_balance();

-- Trigger: Update tenant_user_balances on transaction insert
CREATE TRIGGER tr_update_tenant_balance
  AFTER INSERT ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_tenant_user_balance();

-- Enable Row Level Security
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policy: Business owners can view transactions for their tenant
CREATE POLICY "Tenant owners can view their transactions"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = transactions.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Business owners can create transactions for their tenant
CREATE POLICY "Tenant owners can create transactions"
  ON public.transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = transactions.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Customers can view their own transactions
CREATE POLICY "Users can view own transactions"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
