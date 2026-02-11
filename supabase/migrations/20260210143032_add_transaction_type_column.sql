/*
  # Add transaction_type column to transactions table

  1. Changes
    - Add `transaction_type` column to `transactions` table
      - Type: TEXT
      - Default: 'purchase'
      - Allows tracking whether a transaction is a 'purchase' (earning points) or 'redemption' (spending points)
  
  2. Notes
    - Existing records will automatically get 'purchase' as the default value
    - Future transactions should explicitly set this to either 'purchase' or 'redemption'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'transaction_type'
  ) THEN
    ALTER TABLE transactions 
    ADD COLUMN transaction_type TEXT DEFAULT 'purchase';
  END IF;
END $$;