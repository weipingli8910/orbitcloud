# Publishing OrbitCloud to GitHub

Step-by-step guide to publish your OrbitCloud repository to GitHub.

## Prerequisites

1. **GitHub Account**: You need a GitHub account
2. **Git Installed**: Check with `git --version`
3. **GitHub CLI (optional)**: For easier setup, install `gh` CLI

## Step 1: Check Current Git Status

```bash
cd /Users/weipingli8910/code/orbitcloud

# Check if git is already initialized
git status
```

If you see "not a git repository", proceed to Step 2. If git is already initialized, skip to Step 4.

## Step 2: Initialize Git Repository

```bash
# Initialize git repository
git init

# Check status
git status
```

## Step 3: Create .gitignore (Already Created)

The `.gitignore` file has been created to exclude:
- `node_modules/`
- `.env` files
- `dist/`, `build/`, `.next/`
- Terraform state files
- Credentials and secrets
- IDE files

## Step 4: Add All Files

```bash
# Add all files to staging
git add .

# Check what will be committed
git status
```

## Step 5: Create Initial Commit

```bash
# Create initial commit
git commit -m "Initial commit: OrbitCloud Landing Zone

- Multi-cloud landing zone infrastructure (AWS, Azure, GCP)
- REST API with cloud provider SDK integration
- CLI tool for account management
- React/Next.js frontend with mock API support
- Comprehensive documentation"
```

## Step 6: Create GitHub Repository

### Option A: Using GitHub Website

1. Go to [GitHub.com](https://github.com)
2. Click the **+** icon in the top right
3. Select **New repository**
4. Repository name: `orbitcloud` (or your preferred name)
5. Description: `Multi-cloud platform for automated, secure, and compliant cloud environment provisioning`
6. Choose visibility:
   - **Public**: Anyone can see
   - **Private**: Only you (and collaborators) can see
7. **DO NOT** initialize with README, .gitignore, or license (we already have these)
8. Click **Create repository**

### Option B: Using GitHub CLI

```bash
# Install GitHub CLI if not installed
# brew install gh  # macOS
# gh auth login

# Create repository
gh repo create orbitcloud \
  --description "Multi-cloud platform for automated, secure, and compliant cloud environment provisioning" \
  --public  # or --private
```

## Step 7: Add Remote and Push

After creating the repository on GitHub, you'll see instructions. Use these commands:

```bash
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/orbitcloud.git

# Or if using SSH:
# git remote add origin git@github.com:YOUR_USERNAME/orbitcloud.git

# Verify remote
git remote -v

# Rename default branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 8: Verify

1. Go to your GitHub repository: `https://github.com/YOUR_USERNAME/orbitcloud`
2. Verify all files are there
3. Check that README.md displays correctly

## Complete Command Sequence

Here's the complete sequence if starting fresh:

```bash
cd /Users/weipingli8910/code/orbitcloud

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: OrbitCloud Landing Zone

- Multi-cloud landing zone infrastructure (AWS, Azure, GCP)
- REST API with cloud provider SDK integration
- CLI tool for account management
- React/Next.js frontend with mock API support
- Comprehensive documentation"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/orbitcloud.git

# Set main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

## Important: Before Pushing

### Check for Sensitive Information

```bash
# Search for potential secrets
grep -r "password" . --include="*.env*" --include="*.tfvars" 2>/dev/null
grep -r "secret" . --include="*.env*" --include="*.tfvars" 2>/dev/null
grep -r "key" . --include="*.env*" --include="*.tfvars" 2>/dev/null | grep -v "package.json" | grep -v "tsconfig.json"

# Check for AWS keys
grep -r "AKIA" . 2>/dev/null

# Check for API keys
grep -r "api.*key" . -i --include="*.env*" 2>/dev/null
```

### Files to Exclude (Already in .gitignore)

✅ These are already excluded:
- `.env` files
- `terraform.tfvars` (but `.tfvars.example` is included)
- `node_modules/`
- Credentials and secrets
- Build artifacts

### If You Accidentally Committed Secrets

If you've already committed sensitive data:

```bash
# Remove from git history (use with caution!)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch path/to/secret-file" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (WARNING: This rewrites history)
git push origin --force --all
```

**Better approach**: Use GitHub's secret scanning and rotate any exposed credentials.

## Repository Settings

After publishing, configure:

1. **Repository Settings** → **Secrets and variables** → **Actions**
   - Add secrets for CI/CD (if using GitHub Actions)

2. **Repository Settings** → **Branches**
   - Add branch protection rules for `main`

3. **Repository Settings** → **General**
   - Add topics: `multi-cloud`, `landing-zone`, `terraform`, `aws`, `azure`, `gcp`
   - Add description
   - Enable issues and discussions (if desired)

## Adding a License

If you want to add a license:

```bash
# Create LICENSE file (choose appropriate license)
# Common options: MIT, Apache-2.0, GPL-3.0

# Example for MIT:
cat > LICENSE << 'EOF'
MIT License

Copyright (c) 2024 [Your Name]

[License text]
EOF

git add LICENSE
git commit -m "Add LICENSE"
git push
```

## Future Updates

After initial push, for future updates:

```bash
# Make changes to files
git add .
git commit -m "Description of changes"
git push
```

## Troubleshooting

### Authentication Issues

If you get authentication errors:

```bash
# Use personal access token instead of password
# GitHub no longer accepts passwords for git operations

# Generate token: GitHub → Settings → Developer settings → Personal access tokens
# Use token as password when prompted

# Or use SSH:
ssh-keygen -t ed25519 -C "your_email@example.com"
# Add public key to GitHub → Settings → SSH and GPG keys
# Use SSH URL: git@github.com:USERNAME/orbitcloud.git
```

### Large Files

If you have large files:

```bash
# Check for large files
find . -type f -size +50M -not -path "./.git/*" -not -path "./node_modules/*"

# Use Git LFS for large files
git lfs install
git lfs track "*.zip"
git lfs track "*.tar.gz"
```

### Push Rejected

If push is rejected:

```bash
# Pull first (if repository has content)
git pull origin main --allow-unrelated-histories

# Resolve conflicts if any
# Then push again
git push -u origin main
```

## Quick Reference

```bash
# Check status
git status

# Add files
git add .

# Commit
git commit -m "Your commit message"

# Push
git push

# View remotes
git remote -v

# View commits
git log --oneline
```

## Next Steps After Publishing

1. ✅ Add repository description and topics
2. ✅ Set up branch protection
3. ✅ Add collaborators (if needed)
4. ✅ Set up GitHub Actions for CI/CD (optional)
5. ✅ Enable GitHub Pages for documentation (optional)
6. ✅ Add badges to README (build status, license, etc.)

---

**Ready to publish?** Follow the steps above, and your OrbitCloud repository will be on GitHub! 🚀

