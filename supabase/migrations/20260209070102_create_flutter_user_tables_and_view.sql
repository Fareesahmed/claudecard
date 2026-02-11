/*
  # Create Flutter User Tables and View

  ## Overview
  Creates the user management system with flutter and user_extras tables,
  plus a unified view for easy querying.

  ## New Tables
  
  ### `flutter`
  Core user authentication and contact information
  - `id` (uuid, primary key) - User identifier
  - `name` (text) - User's full name
  - `email` (text, unique) - User's email address
  - `phone` (text) - User's phone number
  - `created_at` (timestamptz) - Account creation timestamp

  ### `user_extras`
  Extended user data for loyalty features
  - `id` (uuid, primary key, foreign key to flutter.id) - Links to flutter table
  - `qr_secret` (text, unique) - Unique QR code secret for scanning
  - `points` (integer, default 0) - User's loyalty points balance
  - `created_at` (timestamptz) - Record creation timestamp

  ## Views
  
  ### `user_profile_view`
  Unified view combining user data from both tables
  - Joins flutter and user_extras on id
  - Returns all fields: id, name, email, phone, qr_secret, points

  ## Security
  - RLS enabled on both tables
  - Users can read their own profile data
  - Users can update their own profile data
  - QR secrets are auto-generated on insert
*/

-- Create flutter table (main user table)
CREATE TABLE IF NOT EXISTS flutter (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create user_extras table (loyalty-specific data)
CREATE TABLE IF NOT EXISTS user_extras (
  id uuid PRIMARY KEY REFERENCES flutter(id) ON DELETE CASCADE,
  qr_secret text UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  points integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create the unified view
CREATE OR REPLACE VIEW user_profile_view AS
SELECT
  f.id,
  f.name,
  f.email,
  f.phone,
  e.qr_secret,
  e.points
FROM
  flutter f
  JOIN user_extras e ON f.id = e.id;

-- Enable RLS
ALTER TABLE flutter ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_extras ENABLE ROW LEVEL SECURITY;

-- Policies for flutter table
CREATE POLICY "Users can read own flutter profile"
  ON flutter FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own flutter profile"
  ON flutter FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own flutter profile"
  ON flutter FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Policies for user_extras table
CREATE POLICY "Users can read own extras"
  ON user_extras FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own extras"
  ON user_extras FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own extras"
  ON user_extras FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Function to automatically create user_extras when flutter record is created
CREATE OR REPLACE FUNCTION create_user_extras()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_extras (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create user_extras
DROP TRIGGER IF EXISTS on_flutter_created ON flutter;
CREATE TRIGGER on_flutter_created
  AFTER INSERT ON flutter
  FOR EACH ROW
  EXECUTE FUNCTION create_user_extras();
