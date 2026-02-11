# Multi-Tenant Loyalty Card SaaS - Complete Setup Guide

This guide will help you set up the complete multi-tenant loyalty card system with subscription management.

## System Architecture

### Mobile App (Expo)
- Customer-facing loyalty card app
- QR code display for scanning
- View points and rewards
- Located in root directory

### Admin Panel (Vite + React)
- Web-based admin dashboard
- Super Admin and Tenant Admin roles
- QR code scanning for points
- Located in `/admin` directory

### Backend (Supabase)
- PostgreSQL database with RLS
- Authentication system
- Edge functions for server-side logic

## Initial Setup

### 1. Database Setup

The database schema has already been applied with the following features:

✅ Multi-tenant architecture
✅ Subscription plans (Free Trial, Basic, Premium, Enterprise)
✅ User roles (super_admin, tenant_admin, tenant_staff)
✅ Rewards system
✅ Transaction tracking
✅ 15-day free trial for new tenants

### 2. Create Super Admin Account

**Option A: Using Edge Function (Recommended)**

Call the deployed edge function to create a super admin:

```bash
curl -X POST https://iuvawuziuqmlubzpkfqr.supabase.co/functions/v1/create-super-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "YourSecurePassword123!"
  }'
```

**Option B: Using Supabase SQL Editor**

1. Sign up for an account through the admin panel
2. Copy your user ID from Supabase Auth dashboard
3. Run this SQL in Supabase SQL Editor:

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('your-user-id-here', 'super_admin');
```

### 3. Admin Panel Setup

```bash
cd admin
npm install
npm run dev
```

The admin panel will be available at `http://localhost:3000`

### 4. Mobile App Setup

The mobile app is already configured and uses the same Supabase instance.

## Usage Guide

### For Super Admin

1. **Login**: Use your super admin credentials
2. **View Tenants**: See all registered businesses and their subscription status
3. **Monitor Revenue**: Track monthly recurring revenue
4. **Manage Subscriptions**: View and manage all subscriptions

**Super Admin Features:**
- Access to all tenant data
- Subscription analytics
- Revenue tracking
- Tenant management

### For Tenant Admin

1. **Sign Up**: Create a new account (automatic 15-day free trial)
2. **Create Rewards**: Set up custom rewards with point values
3. **Scan QR Codes**: Add points to customer accounts
4. **View Analytics**: Monitor business performance
5. **Manage Subscription**: Upgrade to paid plan after trial

**Tenant Admin Features:**
- Create/edit/delete rewards
- QR code scanning for points
- Business analytics
- Customer management
- Subscription management

### For Customers (Mobile App)

1. **Sign Up**: Create an account in the mobile app
2. **Show QR Code**: Display QR code to merchant
3. **Earn Points**: Get points when merchant scans your code
4. **View Rewards**: Browse available rewards
5. **Redeem**: Use points to claim rewards

## Subscription Plans

### Free Trial
- **Price**: $0 (15 days)
- **Users**: 5
- **Transactions**: 100/month
- **Features**: QR scanning, basic rewards

### Basic Plan
- **Price**: $29.99/month or $299.99/year
- **Users**: 25
- **Transactions**: 1,000/month
- **Features**: QR scanning, basic rewards, analytics, email support

### Premium Plan
- **Price**: $99.99/month or $999.99/year
- **Users**: 100
- **Transactions**: 10,000/month
- **Features**: Advanced rewards, priority support, custom branding

### Enterprise Plan
- **Price**: $299.99/month or $2,999.99/year
- **Users**: Unlimited
- **Transactions**: Unlimited
- **Features**: All features, dedicated support, API access

## Database Tables

### Core Tables

- `tenants` - Business accounts
- `subscription_plans` - Available subscription tiers
- `tenant_subscriptions` - Subscription records with trial tracking
- `user_roles` - Role assignments
- `rewards` - Tenant-specific rewards
- `tenant_user_balances` - Customer point balances per tenant
- `transactions` - All point transactions (earn/redeem)
- `brands` - Brand information for merchants

### Security

All tables have Row Level Security (RLS) enabled with policies for:
- Super admins can access all data
- Tenant admins can only access their tenant's data
- Users can only access their own data

## Development Workflow

### Admin Panel Development

```bash
cd admin
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Mobile App Development

```bash
npm run dev      # Start Expo development server
npm run typecheck # Run TypeScript checks
```

### Database Migrations

Migrations are automatically applied through the Supabase MCP integration. Check the `supabase/migrations` folder for all applied migrations.

## Environment Variables

### Admin Panel (admin/.env)
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Mobile App (.env)
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Deployment

### Admin Panel

The admin panel can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy`
- **AWS S3 + CloudFront**: Upload `dist` folder

### Mobile App

The mobile app can be built for:

- **Web**: `npm run build:web`
- **iOS**: Export and build in Xcode
- **Android**: Export and build in Android Studio

## Troubleshooting

### Camera not working in QR scanner

Ensure the browser has camera permissions granted. The QR scanner requires HTTPS in production.

### Super admin can't access tenant data

Verify the user has the `super_admin` role in the `user_roles` table.

### Trial not starting automatically

Check that the trigger `on_tenant_created` exists and is enabled on the `tenants` table.

### Build errors in admin panel

Run `npm install` to ensure all dependencies are installed. Check that Node.js version is 18 or higher.

## Support

For issues or questions:
1. Check the README files in each directory
2. Review the Supabase dashboard for errors
3. Check browser console for client-side errors
4. Review Supabase logs for server-side errors

## Next Steps

1. ✅ Create your super admin account
2. ✅ Start the admin panel
3. ✅ Sign up a test tenant account
4. ✅ Create some test rewards
5. ✅ Test the QR scanning flow
6. ✅ Monitor analytics
7. ✅ Deploy to production

Your multi-tenant loyalty card SaaS is ready to use!
