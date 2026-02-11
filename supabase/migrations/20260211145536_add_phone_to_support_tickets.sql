/*
  # Add Phone Column to Support Tickets

  1. Changes
    - Add phone column to support_tickets table
    - Phone is optional as not all users may have a phone number
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'support_tickets' AND column_name = 'phone'
  ) THEN
    ALTER TABLE support_tickets ADD COLUMN phone text;
  END IF;
END $$;