# Hello World — Next.js & TypeScript for GitHub Pages

A clean Next.js 15 (App Router) and TypeScript Hello World website preconfigured for static export (`./out`) and automated GitHub Pages deployment via GitHub Actions.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Static Build

```bash
npm run build
```

This generates the static site in `./out` ready for static hosting.

## Publish & Deploy to GitHub Pages

1. Create a new repository on GitHub (for example, `hello-world-nextjs`).
2. Push this project to the `main` branch:

```bash
git init
git add .
git commit -m "Initial Next.js Hello World site"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. The included workflow (`.github/workflows/deploy.yml`) will automatically build and deploy your site to `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/` for a root user site).
