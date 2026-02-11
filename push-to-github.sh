#!/bin/bash

# GitHub Push Script
# Run this script to push your code to GitHub

echo "=========================================="
echo "GitHub Push Script"
echo "=========================================="
echo ""

# Check if remote origin exists
if git remote get-url origin > /dev/null 2>&1; then
    echo "✓ Remote origin already configured"
    git remote -v
    echo ""
else
    echo "⚠ No remote origin configured"
    echo ""
    echo "Please enter your GitHub repository URL:"
    echo "Example: https://github.com/yourusername/your-repo-name.git"
    read -p "Repository URL: " REPO_URL

    if [ -z "$REPO_URL" ]; then
        echo "❌ Error: Repository URL cannot be empty"
        exit 1
    fi

    git remote add origin "$REPO_URL"
    echo "✓ Remote origin added"
    echo ""
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    echo "⚠ Uncommitted changes detected"
    echo ""
    read -p "Commit message: " COMMIT_MSG

    if [ -z "$COMMIT_MSG" ]; then
        COMMIT_MSG="Update code"
    fi

    git add .
    git commit -m "$COMMIT_MSG"
    echo "✓ Changes committed"
    echo ""
fi

# Push to GitHub
echo "Pushing to GitHub..."
git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "✓ Successfully pushed to GitHub!"
    echo "=========================================="
    echo ""
    echo "Next steps:"
    echo "1. Go to https://vercel.com"
    echo "2. Import your GitHub repository"
    echo "3. Add environment variables:"
    echo "   - VITE_SUPABASE_URL"
    echo "   - VITE_SUPABASE_ANON_KEY"
    echo "4. Deploy!"
else
    echo ""
    echo "=========================================="
    echo "❌ Push failed"
    echo "=========================================="
    echo ""
    echo "Common issues:"
    echo "1. Authentication error - Set up GitHub CLI or SSH keys"
    echo "2. Repository doesn't exist - Create it on GitHub first"
    echo "3. Permission denied - Check repository access"
fi
