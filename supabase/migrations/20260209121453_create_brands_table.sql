/*
  # Create brands table

  1. New Tables
    - `brands`
      - `id` (uuid, primary key) - Auto-generated unique identifier
      - `name` (text) - Brand name (e.g., "Coffee Corner Cafe")
      - `category` (text) - Brand category (e.g., "Food & Beverage", "Electronics")
      - `description` (text) - Detailed description of the brand
      - `icon_name` (text) - Icon identifier for the brand (e.g., "coffee", "laptop", "store")
      - `logo_url` (text, optional) - URL to brand logo image
      - `is_active` (boolean) - Whether the brand is currently active
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp

  2. Security
    - Enable RLS on `brands` table
    - Add policy for public read access (all users can view brands)
    - Add policy for authenticated users to insert brands
    - Add policy for authenticated users to update brands
    - Add policy for authenticated users to delete brands
*/

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL DEFAULT 'store',
  logo_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active brands"
  ON brands
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all brands"
  ON brands
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert brands"
  ON brands
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update brands"
  ON brands
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete brands"
  ON brands
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS brands_category_idx ON brands(category);
CREATE INDEX IF NOT EXISTS brands_is_active_idx ON brands(is_active);