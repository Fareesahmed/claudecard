/*
  # Fix User Extras Balance Update Trigger

  ## Description
  Fixes the trigger function that updates user_extras table after transactions.
  The user_extras table uses 'id' as the primary key reference, not 'user_id'.

  ## Changes
  - Update update_user_extras_balance() function to use correct column name
  - Function now correctly references user_extras.id instead of user_extras.user_id
*/

-- Drop and recreate the function with correct column reference
CREATE OR REPLACE FUNCTION update_user_extras_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user_extras table with net points change
  UPDATE user_extras
  SET 
    points = COALESCE(points, 0) + NEW.points_earned - COALESCE(NEW.points_spent, 0),
    updated_at = now()
  WHERE id = NEW.user_id;

  -- If no row exists, insert one
  IF NOT FOUND THEN
    INSERT INTO user_extras (id, points, created_at, updated_at)
    VALUES (NEW.user_id, NEW.points_earned - COALESCE(NEW.points_spent, 0), now(), now());
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
