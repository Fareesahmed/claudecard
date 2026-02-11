/*
  # Disable RLS for Testing

  1. Changes
    - Drop all RLS policies from profiles, transactions, loyalty_points, and brands tables
    - Disable RLS on all tables for easier testing
  
  2. Notes
    - This is for testing purposes only
    - RLS should be re-enabled in production for security
*/

-- Drop all policies from profiles
DROP POLICY IF EXISTS "Service role can manage profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Drop all policies from transactions
DROP POLICY IF EXISTS "Service role can manage transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can read own transactions" ON transactions;

-- Drop all policies from loyalty_points
DROP POLICY IF EXISTS "Service role can manage loyalty points" ON loyalty_points;
DROP POLICY IF EXISTS "Users can insert own loyalty points" ON loyalty_points;
DROP POLICY IF EXISTS "Users can read own loyalty points" ON loyalty_points;

-- Drop all policies from brands
DROP POLICY IF EXISTS "Service role can manage brands" ON brands;
DROP POLICY IF EXISTS "Anyone can read brands" ON brands;

-- Disable RLS on all tables
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_points DISABLE ROW LEVEL SECURITY;
ALTER TABLE brands DISABLE ROW LEVEL SECURITY;
