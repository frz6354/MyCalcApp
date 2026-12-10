# Land Price Calculator

A simple, mobile-first **Land Price Calculator** built with Next.js, TypeScript, and Tailwind CSS, preconfigured for static export and automatic GitHub Pages deployment.

## Features

- **Set Base Land Rate**: Default base price of `50,00,000` (50 Lakh), with a slider from `50 Lakh` to `100 Lakh` in `50,000` intervals for a default `1,350 sq ft` base area, plus a large **Update Base Rate** button.
- **Custom Land Area Estimator**: Slider from `500 sq ft` to `5,000 sq ft` in `10 sq ft` intervals, quick-select plot sizes, large `+`/`-` touch steppers, and one-tap quote copy.
- **Mobile-First Ergonomics**: Large touch inputs, oversized slider thumbs, and automatic local persistence of your saved base rate.

## Development & Static Export

```bash
npm install
npm run dev
npm run build
```

Pushing to `main` automatically deploys the static export (`./out`) to GitHub Pages via `.github/workflows/deploy.yml`.
