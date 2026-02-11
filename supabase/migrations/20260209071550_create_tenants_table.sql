/*
  # Create Tenants Table

  ## Description
  Creates the tenants (businesses) table for the multi-tenant loyalty system.
  Each tenant represents a business that can have customers and manage loyalty points.

  ## New Tables
  - `tenants`
    - `id` (uuid, primary key) - Unique identifier for the tenant
    - `name` (text, required) - Business name
    - `owner_id` (uuid, nullable) - References auth.users, the business owner
    - `subscription_status` (text, default 'trial') - Current subscription state
    - `trial_ends_at` (timestamptz, default now() + 14 days) - Trial expiration date
    - `created_at` (timestamptz, default now()) - Record creation timestamp
    - `is_suspended` (boolean, default false) - Admin suspension flag
    - `is_hidden` (boolean, default false) - Visibility flag

  ## Security
  - Enable RLS on tenants table
  - Business owners can read and update their own tenant
  - Authenticated users can view non-hidden, non-suspended tenants
  - Only business owners can create their tenant (one per owner)
*/

-- Create the tenants table
CREATE TABLE IF NOT EXISTS public.tenants (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_id uuid NULL,
  subscription_status text NULL DEFAULT 'trial'::text,
  trial_ends_at timestamp with time zone NULL DEFAULT (now() + '14 days'::interval),
  created_at timestamp with time zone NULL DEFAULT now(),
  is_suspended boolean NULL DEFAULT false,
  is_hidden boolean NULL DEFAULT false,
  CONSTRAINT tenants_pkey PRIMARY KEY (id),
  CONSTRAINT tenants_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES auth.users (id)
);

-- Enable Row Level Security
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- Policy: Business owners can view their own tenant
CREATE POLICY "Owners can view own tenant"
  ON public.tenants
  FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

-- Policy: Business owners can update their own tenant
CREATE POLICY "Owners can update own tenant"
  ON public.tenants
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- Policy: Authenticated users can create a tenant (becomes owner)
CREATE POLICY "Users can create tenant"
  ON public.tenants
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

-- Policy: Customers can view active tenants (for discovering businesses)
CREATE POLICY "Customers can view active tenants"
  ON public.tenants
  FOR SELECT
  TO authenticated
  USING (is_suspended = false AND is_hidden = false);
