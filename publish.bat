@echo off
REM Quick GitHub Publishing Script for Windows
REM Run this after creating your GitHub repository

echo.
echo ========================================================
echo   PH Phishing Domain Monitor - GitHub Publishing
echo ========================================================
echo.

set /p GITHUB_USER="Enter your GitHub username: "
set REPO_NAME=ph-phishing-domain-monitor
set /p INPUT_REPO="Repository name [%REPO_NAME%]: "
if not "%INPUT_REPO%"=="" set REPO_NAME=%INPUT_REPO%

echo.
echo Configuration:
echo   GitHub User: %GITHUB_USER%
echo   Repository:  %REPO_NAME%
echo.

echo Adding GitHub remote...
git remote add origin git@github.com:%GITHUB_USER%/%REPO_NAME%.git

if %errorlevel% neq 0 (
    echo Remote might already exist, updating...
    git remote set-url origin git@github.com:%GITHUB_USER%/%REPO_NAME%.git
)

echo.
echo Renaming branch to main...
git branch -M main

echo.
echo Pushing to GitHub...
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ========================================================
    echo   SUCCESS! Your project is now on GitHub!
    echo ========================================================
    echo.
    echo Repository URL:
    echo   https://github.com/%GITHUB_USER%/%REPO_NAME%
    echo.
    echo Next Steps:
    echo   1. Visit your repository on GitHub
    echo   2. Add topics/tags
    echo   3. Star your own repository
    echo   4. Share with the world!
    echo.
) else (
    echo.
    echo ========================================================
    echo   Push failed. Please check:
    echo ========================================================
    echo   1. GitHub repository was created
    echo   2. SSH key is added to GitHub
    echo   3. You have write access
    echo.
    echo For help, see PUBLISH_TO_GITHUB.md
    echo.
)

pause
