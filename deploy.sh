#!/bin/bash

echo "Building project..."
npm run build

if [ $? -eq 0 ]; then
  echo "Build successful! Pushing to GitHub..."
  git add .
  git commit -m "Deploy: $(date '+%Y-%m-%d %H:%M:%S')"
  git push origin main
  echo "Pushed to GitHub. Vercel will auto-deploy."
else
  echo "Build failed! Please fix errors before deploying."
  exit 1
fi
