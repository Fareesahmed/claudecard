/*
  # Update Support Ticket Email Trigger to Include Phone

  1. Changes
    - Update the trigger function to include phone field in the payload
*/

CREATE OR REPLACE FUNCTION send_support_ticket_email()
RETURNS TRIGGER AS $$
DECLARE
  request_id bigint;
  function_url text;
BEGIN
  -- Construct the edge function URL
  function_url := current_setting('app.settings.supabase_url', true) || '/functions/v1/send-support-email';
  
  -- If the setting is not available, use a default pattern
  IF function_url IS NULL OR function_url = '/functions/v1/send-support-email' THEN
    function_url := 'https://iuvawuziuqmlubzpkfqr.supabase.co/functions/v1/send-support-email';
  END IF;

  -- Make async HTTP request to the edge function
  SELECT http_post(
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
  ) INTO request_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;