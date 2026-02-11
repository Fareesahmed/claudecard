/*
  # Create Notifications System Tables

  ## Description
  Creates tables for managing notifications and tracking which users have received
  and read them. Supports broadcast notifications to multiple users with individual
  read status tracking.

  ## New Tables
  
  ### `notifications`
  - `id` (uuid, primary key) - Unique notification identifier
  - `tenant_id` (uuid, nullable) - Business that created the notification
  - `title` (text, required) - Notification title
  - `message` (text, required) - Notification body content
  - `notification_type` (text, nullable) - Category/type of notification
  - `created_at` (timestamp) - When notification was created
  - `created_by` (uuid, nullable) - User who created the notification

  ### `user_notifications`
  - `id` (uuid, primary key) - Unique record identifier
  - `notification_id` (uuid, required) - References notifications table
  - `user_id` (uuid, required) - User who received this notification
  - `is_read` (boolean, default false) - Whether user has read it
  - `read_at` (timestamp, nullable) - When user read it
  - `created_at` (timestamp) - When notification was delivered to user
  - Unique constraint on (notification_id, user_id) - One delivery per user

  ## Security
  - Enable RLS on both tables
  - Users can only view and update their own notifications
  - Tenant owners can create notifications and view delivery status
  - System can insert notifications for users

  ## Important Notes
  - One notification can be delivered to many users
  - Each user has individual read status
  - Cascading delete: removing notification removes all user deliveries
*/

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tenant_id uuid NULL,
  title text NOT NULL,
  message text NOT NULL,
  notification_type text NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  created_by uuid NULL,
  CONSTRAINT notifications_pkey PRIMARY KEY (id),
  CONSTRAINT notifications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants (id) ON DELETE CASCADE,
  CONSTRAINT notifications_created_by_fkey FOREIGN KEY (created_by) REFERENCES flutter (id) ON DELETE SET NULL
);

-- Create user_notifications table
CREATE TABLE IF NOT EXISTS public.user_notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL,
  user_id uuid NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamp with time zone NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  CONSTRAINT user_notifications_pkey PRIMARY KEY (id),
  CONSTRAINT user_notifications_notification_id_user_id_key UNIQUE (notification_id, user_id),
  CONSTRAINT user_notifications_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES notifications (id) ON DELETE CASCADE,
  CONSTRAINT user_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES flutter (id) ON DELETE CASCADE
);

-- Enable Row Level Security on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Enable Row Level Security on user_notifications
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

-- Notifications Policies

-- Policy: Tenant owners can view their notifications
CREATE POLICY "Tenant owners can view own notifications"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = notifications.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Tenant owners can create notifications
CREATE POLICY "Tenant owners can create notifications"
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = notifications.tenant_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- User Notifications Policies

-- Policy: Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.user_notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: Users can update their own notification read status
CREATE POLICY "Users can update own notification status"
  ON public.user_notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policy: System/Tenant owners can insert user notifications
CREATE POLICY "System can create user notifications"
  ON public.user_notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM notifications
      JOIN tenants ON tenants.id = notifications.tenant_id
      WHERE notifications.id = user_notifications.notification_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Policy: Tenant owners can view delivery status for their notifications
CREATE POLICY "Tenant owners can view notification delivery"
  ON public.user_notifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM notifications
      JOIN tenants ON tenants.id = notifications.tenant_id
      WHERE notifications.id = user_notifications.notification_id
      AND tenants.owner_id = auth.uid()
    )
  );

-- Create indexes for performance

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_tenant_id 
  ON public.notifications (tenant_id);

CREATE INDEX IF NOT EXISTS idx_notifications_created_by 
  ON public.notifications (created_by);

CREATE INDEX IF NOT EXISTS idx_notifications_created_at 
  ON public.notifications (created_at DESC);

-- User notifications indexes
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id 
  ON public.user_notifications (user_id);

CREATE INDEX IF NOT EXISTS idx_user_notifications_notification_id 
  ON public.user_notifications (notification_id);

CREATE INDEX IF NOT EXISTS idx_user_notifications_is_read 
  ON public.user_notifications (user_id, is_read);

-- Function to automatically set read_at timestamp
CREATE OR REPLACE FUNCTION update_notification_read_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_read = true AND OLD.is_read = false THEN
    NEW.read_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update read_at when is_read changes to true
DROP TRIGGER IF EXISTS trigger_update_notification_read_at ON public.user_notifications;
CREATE TRIGGER trigger_update_notification_read_at
  BEFORE UPDATE ON public.user_notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_notification_read_at();
