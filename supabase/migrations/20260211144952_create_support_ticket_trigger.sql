/*
  # Create Support Ticket Email Trigger

  1. Changes
    - Enable the http extension for making HTTP requests from Postgres
    - Create a trigger function that sends support ticket data to the edge function
    - Create a trigger that fires after a support ticket is inserted
  
  2. Security
    - The trigger runs with the privileges of the function owner
    - The edge function endpoint is called with the ticket data
*/

-- Enable the http extension if not already enabled
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Create a function to send support ticket email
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
      'subject', NEW.subject,
      'message', NEW.message,
      'created_at', NEW.created_at
    )::text,
    'application/json'
  ) INTO request_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger that fires after insert
DROP TRIGGER IF EXISTS on_support_ticket_created ON support_tickets;

CREATE TRIGGER on_support_ticket_created
  AFTER INSERT ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION send_support_ticket_email();
