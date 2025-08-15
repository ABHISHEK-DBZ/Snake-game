# Publishing to GitHub

Follow these steps to publish your Snake Game 3D project to GitHub:

## 1. Create a new repository on GitHub

1. Go to [GitHub](https://github.com/) and sign in to your account
2. Click the '+' icon in the top-right corner and select 'New repository'
3. Enter a repository name (e.g., 'snake-game-3d')
4. Add a description: "A modern 3D Snake Game with responsive design"
5. Choose public or private visibility as preferred
6. Do NOT initialize with README, .gitignore, or license (as we already have these files)
7. Click 'Create repository'

## 2. Push your local repository to GitHub

After creating the repository, GitHub will show instructions. Follow the 'push an existing repository' section.

Run these commands in your terminal, replacing `YOUR-USERNAME` with your GitHub username and `REPO-NAME` with your repository name:

```
git remote add origin https://github.com/YOUR-USERNAME/REPO-NAME.git
git branch -M main
git push -u origin main
```

## 3. Verify your repository

1. Refresh your GitHub repository page
2. You should see all your files uploaded with the README displayed
3. Check that all files are present: index.html, style.css, script.js, README.md, and .gitignore

## 4. Enable GitHub Pages (Optional)

To make your game playable online:

1. Go to your repository on GitHub
2. Click 'Settings'
3. Scroll down to 'GitHub Pages' section
4. Under 'Source', select 'main' branch
5. Click 'Save'
6. After a few minutes, your game will be available at: https://YOUR-USERNAME.github.io/REPO-NAME/

Congratulations! Your 3D Snake Game is now published on GitHub and can be shared with others.