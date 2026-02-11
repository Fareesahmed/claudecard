/*
  # Add Automatic Profile Creation Trigger

  1. Changes
    - Create a function to automatically create a profile when a user signs up
    - Create a trigger that calls this function on auth.users insert
  
  2. Security
    - Runs with SECURITY DEFINER to bypass RLS during initial profile creation
    - Only creates profile for new users, doesn't modify existing data
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, total_points, tier)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    0,
    'bronze'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
