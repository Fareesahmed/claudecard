/*
  # Make Phone Optional
  
  ## Changes
  - Alter flutter table to make phone field nullable
  - This allows users to sign up without providing a phone number initially
  - Phone can be added later via profile updates
*/

ALTER TABLE flutter 
ALTER COLUMN phone DROP NOT NULL;