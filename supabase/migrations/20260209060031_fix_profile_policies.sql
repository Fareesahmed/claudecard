/*
  # Fix Profile RLS Policies

  1. Changes
    - Drop existing problematic policies that cause infinite recursion
    - Recreate policies using auth.uid() directly instead of subqueries
  
  2. Security
    - Users can only read/update their own profile (id = auth.uid())
    - Service role maintains full access
*/

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
