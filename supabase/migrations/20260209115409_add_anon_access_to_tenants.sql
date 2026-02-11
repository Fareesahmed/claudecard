/*
  # Add anonymous access to tenants table

  1. Changes
    - Add policy to allow anonymous (unauthenticated) users to view active, non-hidden tenants
    - This enables the "Available Merchants" page to display for guest users

  2. Security
    - Anonymous users can only SELECT (read) data
    - Only active tenants (is_suspended = false) that are not hidden (is_hidden = false) are visible
    - No write permissions for anonymous users
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'tenants' 
    AND policyname = 'Anonymous users can view active tenants'
  ) THEN
    CREATE POLICY "Anonymous users can view active tenants"
      ON tenants
      FOR SELECT
      TO anon
      USING (is_suspended = false AND is_hidden = false);
  END IF;
END $$;
