# FocusPivot

ADHD focus timer app built with React Native + Expo. Gamifies task completion with RPG-style XP, levels, and streaks.

## Quick Start

```bash
cd FocusPivot
npm install
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android), or press `w` for web.

## Features

- Task list with add/edit/delete (long-press to edit)
- 25-minute pomodoro focus timer with start/pause/resume/reset
- XP and leveling system — earn 50 XP per completed session
- Daily streak tracker (consecutive days with at least one session)
- AsyncStorage persistence — all data survives app restart
- 3 navigable screens: TaskList, FocusTimer, Stats

## Tech Stack

- Expo SDK 57 (managed workflow)
- React Navigation 7 (native stack)
- AsyncStorage 2.2 (local persistence)
- TypeScript (strict mode)

## Build

```bash
npx expo build:android   # APK/AAB
npx expo build:ios       # IPA
```

Or use EAS Build:
```bash
npm install -g eas-cli
eas build
```

## Project Structure

```
FocusPivot/
├── App.tsx                  # Entry: NavigationContainer + GameProvider
├── app.json                 # Expo config
├── package.json             # Dependencies
├── src/
│   ├── types.ts             # Task, GameState, LevelInfo types
│   ├── constants.ts         # Timer duration, XP, level thresholds
│   ├── gameLogic.ts         # Pure functions: level calc, streak logic
│   ├── storage.ts           # AsyncStorage load/save
│   ├── GameContext.tsx      # Reducer + auto-persist context
│   └── screens/
│       ├── TaskListScreen.tsx
│       ├── FocusTimerScreen.tsx
│       └── StatsScreen.tsx
```
