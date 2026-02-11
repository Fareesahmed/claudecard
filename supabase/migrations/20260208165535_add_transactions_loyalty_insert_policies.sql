/*
  # Add Insert Policies for Transactions and Loyalty Points

  1. Changes
    - Add INSERT policy for transactions table
    - Add INSERT policy for loyalty_points table
  
  2. Security
    - Users can only insert transactions and loyalty points for themselves
    - Policies check that user_id matches the authenticated user's profile
*/

CREATE POLICY "Users can insert own transactions"
  ON transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (
      SELECT id FROM profiles 
      WHERE email = (auth.jwt() ->> 'email'::text)
      LIMIT 1
    )
  );

CREATE POLICY "Users can insert own loyalty points"
  ON loyalty_points
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (
      SELECT id FROM profiles 
      WHERE email = (auth.jwt() ->> 'email'::text)
      LIMIT 1
    )
  );
