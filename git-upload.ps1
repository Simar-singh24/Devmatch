git init
git remote remove origin 2>$null
git remote add origin https://github.com/Simar-singh24/gaming-ui.git
git checkout -b main

git add package.json
git commit -m "Initialize project dependencies and build scripts"
git add vite.config.js
git commit -m "Configure Vite build tooling and environment"
git add tailwind.config.js
git commit -m "Setup styling system and Tailwind tokens"
git add postcss.config.js
git commit -m "Configure PostCSS core plugins"
git add eslint.config.js
git commit -m "Add ESLint configurations for static analysis"
git add render.yaml
git commit -m "Add production deployment configurations"
git add index.html
git commit -m "Setup document root and meta tags"
git add src\main.jsx
git commit -m "Create React mount entry point"
git add src\App.jsx
git commit -m "Configure application routing hierarchy"
git add src\index.css
git commit -m "Add global CSS design tokens"
git add backend\server.js
git commit -m "Build Express backend core server"
git add src\context
git commit -m "Implement global state management context"
git add src\pages\HeroPage.jsx
git commit -m "Design landing hero page UI"
git add src\pages\HackathonsPage.jsx
git commit -m "Build hackathon directory layout"
git add src\pages\TeamsPage.jsx
git commit -m "Develop team matching UI"
git add src\pages\PeoplePage.jsx
git commit -m "Create people discovery interface"
git add src\pages\DashboardPage.jsx
git commit -m "Build user dashboard view"
git add src\pages\GitHubAnalysisPage.jsx
git commit -m "Integrate GitHub analysis UI"
git add src\pages\AuthPage.jsx
git commit -m "Build authentication flow UI"
git add src\components
git commit -m "Implement reusable front-end components"
git add .
git commit -m "Finalize project architecture and remaining assets"

git push -u origin main --force
