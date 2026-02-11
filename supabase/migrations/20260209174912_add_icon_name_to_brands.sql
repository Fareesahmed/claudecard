/*
  # Add icon_name and updated_at columns to brands table

  1. Changes
    - Add `icon_name` column to brands table for storing icon identifiers
    - Add `updated_at` column to brands table for tracking updates
    - Set default icon_name to 'store' for existing records

  2. Notes
    - This ensures the brands table matches what the mobile app expects
    - The icon_name is used to map to Lucide icons in the mobile app
*/

-- Add icon_name column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'brands' AND column_name = 'icon_name'
  ) THEN
    ALTER TABLE brands ADD COLUMN icon_name text NOT NULL DEFAULT 'store';
  END IF;
END $$;

-- Add updated_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'brands' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE brands ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;