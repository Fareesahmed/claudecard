# Quick Deployment Guide

## One-Command GitHub Push

### Option 1: Using the Push Script (Easiest)

1. **First, create a GitHub repository:**
   - Go to https://github.com/new
   - Create a new repository (don't initialize with README)
   - Copy the repository URL

2. **Run the push script:**
   ```bash
   ./push-to-github.sh
   ```

   The script will:
   - Ask for your GitHub repository URL (if not already set)
   - Commit any changes
   - Push to GitHub automatically

### Option 2: Manual Commands

If you prefer manual commands:

```bash
# Set your GitHub repository URL
git remote add origin https://github.com/yourusername/your-repo-name.git

# Push to GitHub
git branch -M main
git push -u origin main
```

For subsequent pushes:
```bash
git add .
git commit -m "Your commit message"
git push
```

## Deploy to Vercel

1. **Go to https://vercel.com**
2. **Sign in** with your GitHub account
3. **Click "Add New Project"**
4. **Import your GitHub repository**
5. **Add Environment Variables:**
   - `VITE_SUPABASE_URL` → (from your .env file)
   - `VITE_SUPABASE_ANON_KEY` → (from your .env file)
6. **Click Deploy**

## Your Environment Variables

Find these in your `/admin/.env` file:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Copy them to Vercel's Project Settings → Environment Variables.

## Troubleshooting

### Authentication Issues

If you get authentication errors:

**Option A: GitHub CLI (Recommended)**
```bash
# Install GitHub CLI
# macOS: brew install gh
# Windows: Download from https://cli.github.com

# Login
gh auth login

# Push again
./push-to-github.sh
```

**Option B: SSH Keys**
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Add to ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add to GitHub: Settings → SSH Keys → New SSH Key
# Then use SSH URL: git@github.com:username/repo.git
```

### Repository Doesn't Exist

Create it first at https://github.com/new

### Permission Denied

Check that you have write access to the repository.
