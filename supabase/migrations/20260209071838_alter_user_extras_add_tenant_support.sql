/*
  # Alter User Extras Table for Multi-Tenant Support

  ## Description
  Updates the existing user_extras table to support multi-tenant functionality
  by adding tenant_id column and related constraints.

  ## Changes
  - Add `tenant_id` column with foreign key to tenants table
  - Add `updated_at` column for tracking updates (required by triggers)
  - Make `qr_secret` NOT NULL
  - Add unique constraint on `qr_secret` if not exists
  - Add policy for tenant owners to view customer extras
  - Add indexes for performance

  ## Security
  - Adds policy for tenant owners to view their customers' extras
  - Maintains existing user access policies

  ## Important Notes
  - Existing data will have NULL tenant_id (global association)
  - The updated_at column is required by transaction triggers
*/

-- Add tenant_id column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_extras' AND column_name = 'tenant_id'
  ) THEN
    ALTER TABLE public.user_extras ADD COLUMN tenant_id uuid NULL;
  END IF;
END $$;

-- Add updated_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_extras' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.user_extras ADD COLUMN updated_at timestamp with time zone NULL DEFAULT now();
  END IF;
END $$;

-- Make qr_secret NOT NULL (update any existing NULL values first)
UPDATE public.user_extras 
SET qr_secret = encode(gen_random_bytes(16), 'hex') 
WHERE qr_secret IS NULL;

ALTER TABLE public.user_extras 
ALTER COLUMN qr_secret SET NOT NULL;

-- Add unique constraint on qr_secret if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_extras_qr_secret_key'
  ) THEN
    ALTER TABLE public.user_extras 
    ADD CONSTRAINT user_extras_qr_secret_key UNIQUE (qr_secret);
  END IF;
END $$;

-- Add foreign key constraint for tenant_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_extras_tenant_id_fkey'
  ) THEN
    ALTER TABLE public.user_extras 
    ADD CONSTRAINT user_extras_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants (id);
  END IF;
END $$;

-- Add policy for tenant owners to view customer extras (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_extras' AND policyname = 'Tenant owners can view customer extras'
  ) THEN
    CREATE POLICY "Tenant owners can view customer extras"
      ON public.user_extras
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM tenants
          WHERE tenants.id = user_extras.tenant_id
          AND tenants.owner_id = auth.uid()
        )
      );
  END IF;
END $$;

-- Create index on qr_secret for fast QR code lookups
CREATE INDEX IF NOT EXISTS idx_user_extras_qr_secret ON public.user_extras (qr_secret);

-- Create index on tenant_id for tenant-based queries
CREATE INDEX IF NOT EXISTS idx_user_extras_tenant_id ON public.user_extras (tenant_id);
