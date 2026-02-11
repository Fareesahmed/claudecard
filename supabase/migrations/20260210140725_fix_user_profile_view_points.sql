/*
  # Fix User Profile View to Show Correct Points

  ## Changes
  Updates the user_profile_view to calculate total points from tenant_user_balances
  instead of using the outdated user_extras.points field.

  ## Details
  - Drops and recreates user_profile_view
  - Aggregates points across all tenant balances for each user
  - Shows total points sum instead of legacy user_extras.points
*/

-- Drop the existing view
DROP VIEW IF EXISTS user_profile_view;

-- Recreate the view with correct points calculation
CREATE OR REPLACE VIEW user_profile_view AS
SELECT
  f.id,
  f.name,
  f.email,
  f.phone,
  e.qr_secret,
  COALESCE(SUM(tub.points), 0)::integer AS points
FROM
  flutter f
  JOIN user_extras e ON f.id = e.id
  LEFT JOIN tenant_user_balances tub ON f.id = tub.user_id
GROUP BY f.id, f.name, f.email, f.phone, e.qr_secret;
