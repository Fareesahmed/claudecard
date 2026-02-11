/*
  # Add Profile Insert Policy

  1. Changes
    - Add INSERT policy for profiles table to allow users to create their own profile during signup
    - Policy checks that the profile ID matches the authenticated user's ID (auth.uid())
  
  2. Security
    - Users can only insert a profile for themselves (id = auth.uid())
    - Prevents users from creating profiles for other users
*/

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());
