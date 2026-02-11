/*
  # Create tenant_managers table

  1. New Tables
    - `tenant_managers`
      - `id` (uuid, primary key) - Unique identifier for each manager record
      - `user_id` (uuid, not null) - Reference to the auth user who is a manager
      - `tenant_id` (uuid, foreign key) - Reference to the tenant they manage
      - `is_super_admin` (boolean, default false) - Flag for super admin privileges
      - `created_at` (timestamptz) - Timestamp of when the manager was assigned

  2. Indexes
    - Index on `user_id` for fast user lookup
    - Index on `tenant_id` for fast tenant lookup

  3. Security
    - No RLS policies added initially (to be configured based on requirements)
*/

CREATE TABLE IF NOT EXISTS public.tenant_managers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  is_super_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tenant_managers_user_id ON public.tenant_managers(user_id);
CREATE INDEX IF NOT EXISTS idx_tenant_managers_tenant_id ON public.tenant_managers(tenant_id);
