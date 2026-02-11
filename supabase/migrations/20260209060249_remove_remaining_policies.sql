/*
  # Remove Remaining RLS Policies

  1. Changes
    - Drop all remaining RLS policies
  
  2. Notes
    - Completes the RLS removal for testing
*/

-- Drop remaining policies
DROP POLICY IF EXISTS "Anyone can view active brands" ON brands;
DROP POLICY IF EXISTS "Authenticated users can view brands" ON brands;
DROP POLICY IF EXISTS "Users can view own loyalty points" ON loyalty_points;
DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
