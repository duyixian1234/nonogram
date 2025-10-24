# 🎮 Nonogram Game

A modern web-based Nonogram (Picross) puzzle game built with React 19 + TypeScript + Vite.

![Status](https://img.shields.io/badge/status-Phase%202%20Complete-success)
![Tests](https://img.shields.io/badge/tests-82%2F82-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-93.93%25-brightgreen)
![React](https://img.shields.io/badge/React-19.1.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)

[中文文档](./README_CN.md) | English

## ✨ Features

- 🎯 **Complete Game Logic** - Math-based logic puzzle game
- 🎨 **Pixel Art Style** - Retro yet modern visual design
- ⚡ **Smooth Experience** - Powered by React 19 + Vite
- 🧪 **High Test Coverage** - 82 unit tests, 93.93% coverage
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 💾 **Progress Saving** - Auto-save with LocalStorage
- ⏱️ **Timer** - Precise game time tracking
- ↩️ **Undo/Redo** - Full history management
- 🎮 **Level System** - 10 carefully designed levels (target: 128)
- 🎯 **Error Detection** - Real-time error detection and feedback

## 🚀 Quick Start

### Install Dependencies

```bash
pnpm install
```

### Development Mode

```bash
pnpm dev
```

Visit http://localhost:5173

### Run Tests

```bash
# Unit tests
pnpm test

# Unit tests with UI
pnpm test:ui

# Test coverage
pnpm test:coverage

# E2E tests
pnpm test:e2e
```

### Build for Production

```bash
pnpm build
pnpm preview
```

## 🎮 How to Play

1. **Goal**: Find the hidden pattern based on row and column number hints
2. **Controls**:
   - Left click: Fill cell
   - Right click: Mark cell (X)
3. **Hints**: Numbers indicate the count of consecutive filled cells in that row/column
4. **Complete**: Game completes when all cells are correctly filled!

### Example

```
  2 1
2 ■■□
1 □■□
```

First row hint "2" means 2 consecutive filled cells  
First column hint "2 1" means 2 consecutive fills, then 1 fill

## 📁 Project Structure

```
nonogram/
├── src/
│   ├── components/        # React components
│   │   ├── common/       # Common components (Button)
│   │   └── game/         # Game components (Cell, GameBoard, GamePage)
│   ├── hooks/            # Custom hooks (useGameState, useTimer)
│   ├── contexts/         # React contexts (SettingsContext, GameDataContext)
│   ├── utils/            # Utility functions (gameLogic, storage)
│   ├── data/             # Level data
│   └── types/            # TypeScript type definitions
├── tests/
│   ├── unit/             # Unit tests
│   └── e2e/              # E2E tests
└── PRD.md                # Product Requirements Document
```

## 🧪 Testing

Comprehensive test coverage:

- **Unit Tests**: Vitest + React Testing Library
  - Game logic tests (gameLogic): 36/36 passed ✅
  - Game state tests (gameReducer): 36/36 passed ✅
  - Hooks tests (useGameState): 10/10 passed ✅
  - **Total**: 82 tests all passed ✅
  - **Coverage**: 93.93% (Statements), 89.38% (Branches), 94.44% (Functions)
- **E2E Tests**: Playwright
  - Cross-browser testing (Chrome, Firefox, Safari)
  - Mobile device simulation
  - Complete game flow testing

## 💻 Tech Stack

- **Frontend Framework**: React 19.1.1
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite (rolldown-vite 7.1.14)
- **Compiler**: SWC
- **Testing**: Vitest 4.0.2 + Playwright 1.56.1
- **Styling**: CSS Modules
- **State Management**: React Hooks (useReducer + Context API)
- **Code Quality**: ESLint 9.36.0

## 📦 Implemented Features

### Gameplay

- ✅ Complete game logic and validation
- ✅ Left-click to fill, right-click to mark
- ✅ Row/column hint numbers display
- ✅ Completed row/column highlighting
- ✅ Game completion detection
- ✅ Error detection and game failure feedback
- ✅ Batch operation support

### User Interaction

- ✅ Undo/Redo operations (full history)
- ✅ Reset level
- ✅ Pause/Resume game
- ✅ Precise timer (MM:SS format)
- ✅ Level navigation (previous/next)
- ✅ Completion and failure modals

### UI/UX

- ✅ Pixel art style design
- ✅ Smooth animations
- ✅ Responsive layout
- ✅ Square board maintenance
- ✅ Pause overlay
- ✅ Desktop and mobile support

### Technical Features

- ✅ TypeScript type safety
- ✅ CSS Modules style isolation
- ✅ Component-based architecture
- ✅ useReducer state management
- ✅ Custom hooks (useGameState, useTimer, useLocalStorage)
- ✅ LocalStorage persistence (designed)
- ✅ High test coverage (93.93%)
- ✅ Context API (GameDataContext, SettingsContext)

## 📝 Level List

Current playable levels (5×5 Easy):

1. ❤️ Heart
2. 😊 Smiley Face
3. 🏠 House
4. 🌲 Tree
5. ⬆️ Arrow
6. ➕ Cross
7. ⛵ Boat
8. ☕ Cup
9. 💎 Diamond
10. 🐟 Fish

## 🗺️ Roadmap

### Phase 1: Foundation ✅ Complete

- [x] Project setup and configuration
- [x] Test environment setup (Vitest + Playwright)
- [x] TypeScript type system
- [x] Core game logic implementation
- [x] Local storage utilities
- [x] First batch of levels (10)

### Phase 2: Core Game Features ✅ Complete

- [x] Game state management (gameReducer)
- [x] Custom hooks (useGameState, useTimer)
- [x] UI component library
  - [x] Cell component
  - [x] GameBoard component
  - [x] HintNumbers component
  - [x] Timer component
  - [x] Button component
  - [x] GamePage component
- [x] Complete game experience
- [x] High test coverage (93.93%)
- [x] Bug fixes

### Phase 3: Menu and Level System 🚧 In Progress

- [ ] Main menu interface
- [ ] Level selection interface
- [ ] Settings interface
- [ ] Progress saving system
- [ ] Level unlock logic
- [ ] Add 22 more easy levels (complete 32 5×5 levels)
- [ ] 32 medium levels (10×10)
- [ ] 32 hard levels (15×15)
- [ ] 32 expert levels (20×20)

### Phase 4: User Experience Enhancement

- [ ] Sound effects system
- [ ] More animation effects
- [ ] Dark theme support
- [ ] Best time records
- [ ] Statistics display

### Phase 5: Advanced Features

- [ ] Daily challenges
- [ ] Achievement system
- [ ] Custom level editor
- [ ] Level sharing functionality

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📄 License

MIT License

## 🙏 Acknowledgments

- Game inspired by classic Picross/Nonogram games
- Built with React 19's latest features
- Lightning-fast development with Vite

---

**Development Status**: 🟢 Active Development  
**Last Updated**: October 24, 2025
