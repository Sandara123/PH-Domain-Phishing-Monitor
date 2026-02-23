#!/bin/bash
# Quick GitHub Publishing Script
# Run this after creating your GitHub repository

echo "🚀 PH Phishing Domain Monitor - GitHub Publishing Script"
echo "=========================================================="
echo ""

# Get GitHub username
read -p "Enter your GitHub username: " GITHUB_USER

# Confirm repository name
REPO_NAME="ph-phishing-domain-monitor"
read -p "Repository name [$REPO_NAME]: " INPUT_REPO
REPO_NAME=${INPUT_REPO:-$REPO_NAME}

echo ""
echo "📝 Configuration:"
echo "  GitHub User: $GITHUB_USER"
echo "  Repository:  $REPO_NAME"
echo ""

# Add remote
echo "🔗 Adding GitHub remote..."
git remote add origin "git@github.com:$GITHUB_USER/$REPO_NAME.git"

# Check if successful
if [ $? -eq 0 ]; then
    echo "✅ Remote added successfully"
else
    echo "⚠️  Remote might already exist, updating..."
    git remote set-url origin "git@github.com:$GITHUB_USER/$REPO_NAME.git"
fi

# Rename branch to main
echo "🔄 Renaming branch to main..."
git branch -M main

# Push to GitHub
echo "⬆️  Pushing to GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SUCCESS! Your project is now on GitHub!"
    echo ""
    echo "📍 Repository URL:"
    echo "   https://github.com/$GITHUB_USER/$REPO_NAME"
    echo ""
    echo "📝 Next Steps:"
    echo "   1. Visit your repository on GitHub"
    echo "   2. Add topics/tags (see PUBLISH_TO_GITHUB.md)"
    echo "   3. Star your own repository ⭐"
    echo "   4. Share with the world! 🌍"
    echo ""
else
    echo ""
    echo "❌ Push failed. Please check:"
    echo "   1. GitHub repository was created"
    echo "   2. SSH key is added to GitHub"
    echo "   3. You have write access"
    echo ""
    echo "For help, see PUBLISH_TO_GITHUB.md"
fi
