# Quick Start Guide - Admin Panel in Bolt

Your multi-tenant SaaS loyalty card admin panel is now ready to use directly in Bolt!

## Access the Admin Panel

The admin panel will automatically load in your Bolt browser preview when you start the dev server.

### First Time Setup

1. **Sign Up as a Tenant**
   - Click "Sign up for free trial" on the login page
   - Enter your business name, email, and password
   - You'll automatically get a 15-day free trial
   - You'll be redirected to the Tenant Admin dashboard

2. **Create a Super Admin (Optional)**

   To access super admin features, run this command in a terminal:

   ```bash
   curl -X POST https://iuvawuziuqmlubzpkfqr.supabase.co/functions/v1/create-super-admin \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml1dmF3dXppdXFtbHVienBrZnFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1NTU5OTksImV4cCI6MjA4NjEzMTk5OX0.Bx5D_Wm8CsAVHU47OJdsjjaNA6NB1jDaa7cA9UxWuYQ" \
     -d '{
       "email": "superadmin@example.com",
       "password": "YourSecurePassword123!"
     }'
   ```

   Then log in with those credentials to access the Super Admin dashboard.

## Using the Admin Panel

### For Tenant Admins

Once logged in as a tenant admin, you can:

1. **Create Rewards**
   - Go to "Rewards" tab
   - Click "Add Reward"
   - Set title, description, points required, and value
   - Click "Create Reward"

2. **Scan QR Codes**
   - Go to "Scan QR Code" tab
   - Set the number of points to add
   - Click "Start Scanning"
   - Point your camera at a customer's QR code
   - Points are automatically added to their account

3. **View Analytics**
   - Go to "Analytics" tab
   - See total users, points issued, redemptions
   - View recent transactions

4. **Trial Information**
   - Your trial period countdown is shown in the sidebar
   - You have 15 days to try all features for free

### For Super Admins

Super admins have access to:

1. **Tenant Management**
   - View all registered businesses
   - See subscription status for each tenant
   - Monitor trial periods

2. **Subscription Analytics**
   - View monthly recurring revenue
   - Track active subscriptions vs trials
   - Monitor subscription conversions

## Subscription Plans

### Free Trial (Current)
- 15 days free
- 5 users max
- 100 transactions/month
- QR scanning & basic rewards

### After Trial

**Basic Plan** - $29.99/month
- 25 users
- 1,000 transactions/month
- Analytics included

**Premium Plan** - $99.99/month
- 100 users
- 10,000 transactions/month
- Advanced features

**Enterprise Plan** - $299.99/month
- Unlimited users & transactions
- API access & dedicated support

## Mobile App Integration

Customers use the mobile app (in the root directory) to:
- Display their QR code
- View their points balance
- Browse and redeem rewards

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Try using HTTPS (required for camera in production)
- Check if another app is using the camera

### Can't See Rewards
- Make sure you're logged in as a tenant admin
- Check that rewards were created successfully
- Verify RLS policies in Supabase

### Points Not Adding
- Verify the customer has an account in the mobile app
- Check that the QR code is displaying correctly
- Ensure your trial hasn't expired

## Need Help?

- Check the full `SETUP_GUIDE.md` for detailed information
- Review `admin/README.md` for admin panel specifics
- Check Supabase dashboard for data issues

## What's Next?

1. Create some test rewards
2. Test QR scanning with the mobile app
3. Invite team members as staff
4. Monitor your analytics
5. Upgrade to a paid plan when ready

Your multi-tenant SaaS is ready to go!
