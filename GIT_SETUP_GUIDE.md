# 🔧 Git Setup and Troubleshooting Guide

## 📍 Current Location Check

First, make sure you're in the correct directory:

```powershell
# Check current directory
pwd

# You should see something like:
# C:\Users\tjcca\Desktop\Software Development\Resume management platform

# If not, navigate to the project folder:
cd "Resume management platform"
```

---

## 🚀 Complete Git Setup (Step by Step)

### Step 1: Check if Git is installed

```powershell
git --version
```

**Expected output:** `git version 2.x.x`

**If you get an error:**
- Download Git from: https://git-scm.com/download/win
- Install it
- Restart PowerShell
- Try again

---

### Step 2: Configure Git (First time only)

```powershell
# Set your name
git config --global user.name "Your Name"

# Set your email (use your GitHub email)
git config --global user.email "your.email@example.com"

# Verify settings
git config --list
```

---

### Step 3: Initialize Git Repository

```powershell
# Initialize Git in your project folder
git init

# Check status
git status
```

**Expected output:** Should show untracked files

---

### Step 4: Add Files to Git

```powershell
# Add all files
git add .

# Check what was added
git status
```

**Expected output:** Files should now be "staged for commit" (green)

---

### Step 5: Commit Files

```powershell
git commit -m "Initial commit: Resume management platform"
```

**Expected output:** Should show number of files changed

---

### Step 6: Create Main Branch

```powershell
# Rename branch to main (if needed)
git branch -M main

# Verify branch name
git branch
```

**Expected output:** `* main`

---

### Step 7: Add Remote Repository

**First, create a repository on GitHub:**
1. Go to https://github.com
2. Click the `+` icon → New repository
3. Name it: `resume-platform`
4. Don't check any boxes
5. Click "Create repository"
6. Copy the repository URL

**Then add it to your local Git:**

```powershell
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/resume-platform.git

# Verify remote was added
git remote -v
```

**Expected output:**
```
origin  https://github.com/YOUR_USERNAME/resume-platform.git (fetch)
origin  https://github.com/YOUR_USERNAME/resume-platform.git (push)
```

---

### Step 8: Push to GitHub

```powershell
git push -u origin main
```

---

## 🐛 Common Errors and Solutions

### Error 1: "git: command not found" or "git 不是内部或外部命令"

**Problem:** Git is not installed or not in PATH

**Solution:**
1. Download Git: https://git-scm.com/download/win
2. Install with default settings
3. Restart PowerShell
4. Try again

---

### Error 2: "fatal: not a git repository"

**Problem:** You're not in the project folder or Git is not initialized

**Solution:**
```powershell
# Navigate to project folder
cd "C:\Users\tjcca\Desktop\Software Development\Resume management platform"

# Initialize Git
git init
```

---

### Error 3: "fatal: remote origin already exists"

**Problem:** Remote repository was already added

**Solution:**
```powershell
# Remove existing remote
git remote remove origin

# Add it again with correct URL
git remote add origin https://github.com/YOUR_USERNAME/resume-platform.git
```

---

### Error 4: "src refspec main does not match any"

**Problem:** No commits yet or wrong branch name

**Solution:**
```powershell
# Make sure you have committed files
git add .
git commit -m "Initial commit"

# Create main branch
git branch -M main

# Push again
git push -u origin main
```

---

### Error 5: "Permission denied" or "Authentication failed"

**Problem:** GitHub authentication issue

**Solution:** You need a Personal Access Token (not your password)

#### Create a Personal Access Token:

1. **Go to GitHub Settings:**
   - Click your profile picture → Settings
   - Scroll down → Developer settings
   - Personal access tokens → Tokens (classic)
   - Generate new token (classic)

2. **Configure Token:**
   ```
   Note: Resume Platform
   Expiration: 90 days (or No expiration)
   Scopes: Check "repo" (all sub-items)
   ```

3. **Generate and Copy Token:**
   - Click "Generate token"
   - Copy the token (starts with `ghp_`)
   - ⚠️ Save it somewhere safe - you won't see it again!

4. **Use Token When Pushing:**
   ```powershell
   git push -u origin main
   
   # When prompted:
   Username: your-github-username
   Password: paste-your-token-here
   ```

---

### Error 6: "failed to push some refs"

**Problem:** Remote repository has changes you don't have locally

**Solution:**
```powershell
# Pull changes first
git pull origin main --allow-unrelated-histories

# Then push
git push -u origin main
```

---

### Error 7: PowerShell Execution Policy Error

**Problem:** PowerShell script execution is restricted

**Solution:**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then try Git commands again
```

---

## 🎯 Quick Command Reference

### Check Status
```powershell
git status                    # See what files changed
git log --oneline            # See commit history
git remote -v                # See remote repositories
git branch                   # See current branch
```

### Make Changes
```powershell
git add .                    # Stage all changes
git add filename.txt         # Stage specific file
git commit -m "message"      # Commit changes
git push                     # Push to GitHub
```

### Undo Changes
```powershell
git restore filename.txt     # Discard changes in file
git reset HEAD~1             # Undo last commit (keep changes)
git reset --hard HEAD~1      # Undo last commit (discard changes)
```

---

## 🔍 Diagnostic Commands

Run these to help diagnose issues:

```powershell
# 1. Check Git version
git --version

# 2. Check current directory
pwd

# 3. List files in directory
ls

# 4. Check Git status
git status

# 5. Check remote repositories
git remote -v

# 6. Check Git configuration
git config --list

# 7. Check branch
git branch
```

---

## 📋 Complete Setup Checklist

Copy and paste these commands one by one:

```powershell
# 1. Navigate to project
cd "C:\Users\tjcca\Desktop\Software Development\Resume management platform"

# 2. Initialize Git
git init

# 3. Configure Git (first time only)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 4. Add all files
git add .

# 5. Commit files
git commit -m "Initial commit: Resume management platform"

# 6. Create main branch
git branch -M main

# 7. Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/resume-platform.git

# 8. Push to GitHub
git push -u origin main
```

---

## 🎨 Alternative: Use GitHub Desktop (Easier)

If command line is too complex, use GitHub Desktop:

1. **Download:** https://desktop.github.com/
2. **Install and login** with your GitHub account
3. **Add repository:**
   - File → Add Local Repository
   - Browse to: `C:\Users\tjcca\Desktop\Software Development\Resume management platform`
4. **Publish:**
   - Click "Publish repository"
   - Choose name: `resume-platform`
   - Click "Publish repository"

Done! Much easier! 😊

---

## 📞 Still Having Issues?

If you're still stuck, please provide:

1. **The exact error message** you're seeing
2. **The command** you ran
3. **Output of these diagnostic commands:**
   ```powershell
   git --version
   pwd
   git status
   git remote -v
   ```

I'll help you fix it! 🚀

---

## ✅ Success Indicators

You'll know it worked when:

1. ✅ `git push` completes without errors
2. ✅ You can see your code at: `https://github.com/YOUR_USERNAME/resume-platform`
3. ✅ All your files are visible on GitHub
4. ✅ You see "Initial commit" in the commit history

---

## 🎉 Next Steps After Successful Push

Once your code is on GitHub:

1. **Deploy to Railway:**
   - Go to https://railway.app/
   - Login with GitHub
   - New Project → Deploy from GitHub repo
   - Select `resume-platform`
   - Add PostgreSQL database
   - Set environment variables
   - Deploy!

2. **Share your repository:**
   - Send the GitHub link to others
   - They can view your code
   - They can contribute (if public)

Good luck! 🚀
