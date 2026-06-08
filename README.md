# HexCode Guessing Game

A fun, interactive color hex code guessing game built with React, TypeScript, and Tailwind CSS. Challenge yourself to guess the exact hex code for the displayed colors!

## Features

- 🎨 **Three Difficulty Levels**: Easy, Medium, and Hard with progressive challenges
- 💡 **Hints System**: Get hints on Easy and Medium modes
- 📊 **Score Tracking**: Earn points based on accuracy and number of guesses
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- ⚡ **Fast Feedback**: Get color distance hints to guide your guesses
- 🎯 **Clean UI**: Modern, intuitive interface built with Tailwind CSS

## Difficulty Levels

- **Easy**: First 3 characters of hex code shown as hint
- **Medium**: First 2 characters shown, hints available
- **Hard**: No hints, pure guessing challenge

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The game will open in your browser at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

This creates an optimized build in the `dist` directory.

## Game Mechanics

1. A random color is displayed
2. You have unlimited guesses to match the hex code
3. Each correct guess earns points (100 - 10 per guess attempt)
4. Color proximity hints help guide your guesses
5. Use hints on Easy and Medium modes to help you out

## Technologies Used

- **React 18**: UI framework
- **TypeScript**: Type-safe code
- **Vite**: Lightning-fast build tool
- **Tailwind CSS**: Utility-first styling
- **PostCSS & Autoprefixer**: CSS processing

## Deploying to Netlify

Share the game with friends instantly on the web:

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Connect to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Select your GitHub repository
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Click "Deploy site"

3. **That's it!** Your game will be live at a Netlify URL like `hexcode-game-abc123.netlify.app`

The `netlify.toml` file is already configured for automatic deployments.

## Converting to Android App

To convert this to an Android app for Google Play:

1. Use **Capacitor** or **React Native**:
   - Install Capacitor: `npm install @capacitor/core @capacitor/cli`
   - Build web: `npm run build`
   - Add Android: `npx cap add android`
   - Open in Android Studio: `npx cap open android`

2. Or use **Expo** with React Native for a native experience

3. Configure in `capacitor.config.json` or native build settings

## Project Structure

```
src/
├── App.tsx          # Main game component with all logic
├── main.tsx         # React entry point
└── index.css        # Tailwind styles

public/
└── index.html       # HTML template
```

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run type-check` - Run TypeScript type checking

## License

MIT License - Feel free to use and modify!

## Future Enhancements

- [ ] Leaderboard system
- [ ] Multiplayer mode
- [ ] Different game modes (RGB, HSL, color names)
- [ ] Achievements/badges
- [ ] Theme customization
- [ ] Offline mode PWA support
