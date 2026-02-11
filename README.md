# Multi-Tenant Loyalty Card System

A comprehensive loyalty card management system with both mobile app and admin panel.

## Project Structure

- `/app` - Expo React Native mobile application
- `/admin` - Vite React admin dashboard
- `/supabase` - Database migrations and edge functions

## Deployment to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin master
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repository
4. Vercel will automatically detect the configuration from `vercel.json`

### 3. Configure Environment Variables in Vercel

Add these environment variables in your Vercel project settings:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can find these values in your Supabase project settings or in the `.env` file (but never commit the `.env` file).

## Local Development

### Admin Panel

```bash
npm run dev
```

This starts the admin panel at http://localhost:3000

### Mobile App

```bash
npm run dev:mobile
```

This starts the Expo development server.

## Database

The project uses Supabase for:
- Authentication
- PostgreSQL database
- Row Level Security (RLS)
- Edge Functions

Database migrations are located in `/supabase/migrations/`.

## Features

### Admin Panel
- Multi-tenant management
- Super admin dashboard
- Tenant admin dashboard
- User management
- QR code scanning for points
- Rewards management
- Analytics

### Mobile App
- User authentication
- Loyalty card display with QR code
- Points tracking
- Transaction history
- Rewards catalog
- Brand information

## Tech Stack

- **Frontend**: React, Vite, TypeScript
- **Mobile**: React Native, Expo
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Deployment**: Vercel (Admin), Supabase (Database + Functions)
