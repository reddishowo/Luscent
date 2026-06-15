# Luscent

Know where your money goes.

Luscent is a minimalist personal expense tracker built with Expo and React Native. It is designed for fast daily expense logging: open the app, enter an amount, choose a category, save, and close it.

The app focuses on clarity over complexity. It avoids accounting-heavy workflows and gives users a simple spending journal with monthly totals, recent transactions, searchable history, lightweight statistics, and optional purchase sentiment tracking.

## Features

- Dashboard with current month spending, monthly budget, and remaining balance
- Quick add expense flow with amount, category, note, date, and optional sentiment
- Local SQLite persistence
- Searchable transaction history
- Edit and delete transactions
- Monthly trend chart
- Category spending breakdown
- Sentiment spending analysis
- Settings for currency, monthly budget, theme, language, and JSON export
- English and Indonesian language support
- Light, dark, and system appearance modes
- Responsive layouts for Android, iOS, and web
- Animated cards, rows, charts, and web tab interactions

## Product Idea

Most personal finance apps become too heavy for everyday use. Luscent is intentionally smaller:

```text
Open app -> record expense -> close app
```

The key differentiator is purchase sentiment. Each expense can optionally be marked with a feeling:

- Satisfied
- Worth It
- Impulse Buy
- Regret

This makes Luscent feel more like a spending journal than an accounting tool. Over time, users can see not only where money went, but which spending felt worthwhile.

## Tech Stack

- React Native
- Expo SDK 56
- TypeScript
- Expo Router
- Expo SQLite
- Zustand
- React Native Reanimated
- React Native Safe Area Context
- React Native Web

## Getting Started

### Prerequisites

- Node.js 22 or compatible with Expo SDK 56
- npm
- Expo Go on Android or iOS, or an emulator/simulator

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm start
```

Then choose where to run the app from the Expo CLI:

- Press `a` for Android
- Press `i` for iOS
- Press `w` for web
- Scan the QR code with Expo Go

You can also run platform-specific commands:

```bash
npm run android
npm run ios
npm run web
```

## Available Scripts

```bash
npm start
```

Starts the Expo development server.

```bash
npm run android
```

Starts the app for Android.

```bash
npm run ios
```

Starts the app for iOS.

```bash
npm run web
```

Starts the web version.

```bash
npm run lint
```

Runs Expo ESLint checks.

```bash
npm run reset-project
```

Runs the original Expo reset script. Use with care because this can remove the current app structure.

## Project Structure

```text
src/
  app/
    _layout.tsx       App shell, SQLite provider, theme provider, tabs
    index.tsx         Dashboard
    add.tsx           Add and edit expense screen
    history.tsx       Search, edit, and delete transaction history
    statistics.tsx    Monthly trend, categories, sentiment analysis
    settings.tsx      Currency, budget, theme, language, export

  components/
    app-tabs.tsx      Native tabs for Android/iOS
    app-tabs.web.tsx  Custom bottom tabs for web
    ledger/
      ledger-ui.tsx   Shared cards, rows, layout, empty states

  constants/
    theme.ts          Color palette, spacing, content width, tab insets

  features/
    ledger/
      constants.ts    Categories, sentiments, defaults, colors
      database.ts     SQLite migrations
      format.ts       Money/date formatting helpers
      i18n.ts         English and Indonesian translations
      repository.ts   SQLite repository functions
      selectors.ts    Derived dashboard/statistics data
      store.ts        Zustand store
      types.ts        TypeScript domain types

  hooks/
    use-theme.ts      Theme lookup from settings/system scheme
```

## Data Storage

Luscent stores data locally with `expo-sqlite`.

The database currently contains:

- `transactions`
- `settings`

Transactions include:

- amount
- category
- optional note
- date
- optional sentiment
- created/updated timestamps

Settings include:

- currency
- monthly budget
- theme mode
- language

The SQLite database name is currently `ledger.db` for compatibility with earlier local builds. The app has been renamed to Luscent, but the database filename was intentionally left unchanged so existing local test expenses are not erased by the rename.

## Localization

The app supports:

- English
- Indonesian

Language can be changed in Settings. UI labels, category labels, sentiment labels, relative date groups, and date formatting respond to the selected language.

## Statistics Behavior

The monthly trend uses the device's current date at runtime.

For example:

- If the device date is in June, the trend starts from June.
- If the device date changes to July, the trend starts from July.

This is dynamic and not hard-coded to a specific month.

## Design Notes

Luscent is designed around a few product principles:

- Minimal screens
- Fast transaction entry
- Large readable typography
- Rounded surfaces
- Clear visual hierarchy
- Native bottom navigation for Android/iOS
- Responsive web bottom navigation
- Smooth but restrained animations

## Verification

Before pushing or opening a pull request, run:

```bash
npx tsc --noEmit
npm run lint
npx expo export --platform web --output-dir /private/tmp/luscent-web-export
```

These commands verify TypeScript, linting, and web bundling.

## Roadmap Ideas

Possible future improvements:

- Recurring expenses
- Budget alerts
- More detailed export options
- Cloud sync
- Multi-device sync
- AI spending insights
- Custom categories
- Transaction attachments or receipts

## License

This project includes a `LICENSE` file. See it for licensing details.
