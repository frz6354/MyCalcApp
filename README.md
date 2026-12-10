# Land Price Calculator

A simple, mobile-first **Land Price Calculator** built with Next.js, TypeScript, and Tailwind CSS, preconfigured for static export and automatic GitHub Pages deployment.

## Features

- **Price per Unit (Default: Biswa)**: Readonly by default at `50,00,000` (50 Lakh) per Biswa (`1 Biswa = 1,360 sq ft`), with a compact **Edit** button to switch between standard units (Biswa, Bigha, Acre, Katha, Sq Yard / Gaj, Sq Meter, Sq Ft), adjust the price using the slider or `+`/`-` buttons, and save with **Update Base Rate**.
- **Custom Land Area Estimator**: Slider from `500 sq ft` to `5,000 sq ft` in `10 sq ft` intervals, quick-select plot sizes, large `+`/`-` touch steppers, and one-tap quote copy.
- **Mobile-First Ergonomics**: Large touch inputs, oversized slider thumbs, and automatic local persistence of your saved base rate.

## Development & Static Export

```bash
npm install
npm run dev
npm run build
```

Pushing to `main` automatically deploys the static export (`./out`) to GitHub Pages via `.github/workflows/deploy.yml`.
