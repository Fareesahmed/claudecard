/*
  # Disable RLS on Settings Table

  1. Changes
    - Disable Row Level Security on `settings` table to allow unrestricted access
  
  2. Security Note
    - This removes all access restrictions from the settings table
    - Any user (authenticated or anonymous) can read, insert, update, or delete records
    - This is suitable for testing but should be reconsidered for production
*/

ALTER TABLE settings DISABLE ROW LEVEL SECURITY;
