/*
  # Fix Support Ticket Email Trigger
  
  1. Changes
    - Fix the trigger function to properly handle the HTTP response
    - Don't try to store the response in a bigint variable
    - The trigger now correctly returns NEW without type errors
  
  2. Notes
    - The http_post function returns a complex http_response type
    - We don't need to store the response, just make the call
*/

-- Recreate the function with proper handling
CREATE OR REPLACE FUNCTION send_support_ticket_email()
RETURNS TRIGGER AS $$
DECLARE
  function_url text;
BEGIN
  -- Construct the edge function URL
  function_url := 'https://iuvawuziuqmlubzpkfqr.supabase.co/functions/v1/send-support-email';

  -- Make HTTP request to the edge function (fire and forget)
  PERFORM http_post(
    function_url,
    jsonb_build_object(
      'id', NEW.id,
      'user_id', NEW.user_id,
      'email', NEW.email,
      'phone', NEW.phone,
      'subject', NEW.subject,
      'message', NEW.message,
      'created_at', NEW.created_at
    )::text,
    'application/json'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;