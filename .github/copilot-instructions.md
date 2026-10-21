# HexCode Game - Development Instructions

This is a color hex code guessing game built with React, TypeScript, Vite, and Tailwind CSS.

## Project Overview

- **Purpose**: Interactive game where users guess hex codes for displayed colors
- **Tech Stack**: React 18, TypeScript, Vite, Tailwind CSS
- **Target Platforms**: Web (primary), Android app via Capacitor
- **Difficulty Levels**: Easy, Medium, Hard with hints and scoring

## Setup & Dependencies

All dependencies are managed via npm. The project includes:

- React & React DOM for UI
- TypeScript for type safety
- Vite for fast development and builds
- Tailwind CSS for styling
- PostCSS for CSS processing

Install dependencies with: `npm install`

## Key Features

1. **Game Logic** (src/App.tsx):
   - Random color generation
   - Hex code guessing with validation
   - Distance-based feedback
   - Scoring system (100 - 10 per guess)
   - Difficulty-based hints

2. **Difficulty Levels**:
   - Easy: First 3 hex chars shown
   - Medium: First 2 hex chars shown
   - Hard: No hints available

3. **UI/UX**:
   - Responsive design (mobile-first)
   - Dark theme with color feedback
   - Guess history
   - Real-time score tracking

## Development Workflow

1. **Start Dev Server**: `npm run dev` (opens at http://localhost:3000)
2. **Type Check**: `npm run type-check` (verify TypeScript)
3. **Build**: `npm run build` (production build in dist/)
4. **Preview**: `npm run preview` (test production build locally)

## Code Structure

- **src/App.tsx**: Main game component (all logic in one file for simplicity)
- **src/main.tsx**: React entry point
- **src/index.css**: Tailwind CSS imports
- **index.html**: HTML template with root div
- **vite.config.ts**: Vite configuration
- **tailwind.config.js**: Tailwind CSS configuration
- **tsconfig.json**: TypeScript configuration

## Converting to Android App

### Option 1: Capacitor (Recommended)
```bash
npm run build
npm install @capacitor/core @capacitor/cli
npx cap add android
npx cap open android
```

### Option 2: React Native / Expo
- Use Expo for faster mobile development
- Requires code adaptation to React Native components

### Option 3: PWA + Google Play
- Make it a Progressive Web App
- Wrap with TWA (Trusted Web Activity)
- Publish to Google Play Store

## Important Notes

- All game logic is in App.tsx for easy Android/web sharing
- Uses only React hooks (no external game libraries needed)
- Responsive Tailwind CSS for all screen sizes
- TypeScript strict mode enabled for type safety

## Testing

- Test on mobile browsers before converting to native app
- Check color display accuracy on different screens
- Verify input validation handles various hex formats

## Future Enhancements

- Leaderboard / persistent scores
- Multiplayer mode
- Additional game modes (RGB, HSL, color names)
- Achievements system
- Offline PWA support
