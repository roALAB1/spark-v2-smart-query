# Spark V2 - Smart Query Assistant

Intelligent query validation and optimization for Intent and B2B search.

## 🎯 Features

- **Dual Search Modes**: Intent search for people, B2B search for companies
- **7-Rule Validation System**: Comprehensive query quality analysis
- **Real-Time Feedback**: Instant validation as you type
- **Smart Scoring**: 0-100 quality score with weighted rules
- **Actionable Suggestions**: Clear guidance to improve queries
- **Advanced Options**: Context phrases, lens, and granularity controls

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

## 📦 Bundle Size

- **Total (gzipped)**: 148.12 KB
- **JavaScript**: 141.84 KB
- **CSS**: 5.94 KB
- **HTML**: 0.34 KB

## 🛠️ Tech Stack

- **React** 19.2.3 - UI framework
- **TypeScript** 5.9.3 - Type safety
- **Vite** 7.2.7 - Build tool
- **Tailwind CSS** 4.1.18 - Styling
- **Radix UI** - Accessible components
- **Lucide React** - Icons
- **Wouter** - Lightweight routing

## 📊 Validation Rules

1. **Length Check** (10% weight) - 10-500 characters optimal
2. **Vague Terms** (15% weight) - Detects marketing language
3. **Question Format** (15% weight) - Enforces keyword format
4. **Specificity** (20% weight) - Requires concrete terms
5. **Keyword Density** (10% weight) - Prevents repetition
6. **Mode Alignment** (15% weight) - Intent vs B2B validation
7. **Actionability** (15% weight) - Ensures meaningful queries

## 🎨 Design Principles

- **Minimal Dependencies**: Only 14 packages (vs 92 in v1)
- **Simple Components**: 4 focused components (<150 lines each)
- **No Heavy Libraries**: Avoided Recharts, MUI, etc.
- **Performance First**: Bundle under 150KB target
- **Accessible**: Keyboard navigation, ARIA labels
- **Responsive**: Mobile-first design

## 📁 Project Structure

```
src/
├── components/          # UI components
│   ├── ModeSelector.tsx
│   ├── QueryInput.tsx
│   ├── ValidationDisplay.tsx
│   └── AdvancedOptions.tsx
├── lib/                 # Utilities
│   ├── queryValidation.ts
│   └── utils.ts
├── pages/               # Page components
│   └── SparkPage.tsx
├── App.tsx              # Routing
├── main.tsx             # Entry point
└── index.css            # Global styles
```

## 🔧 Development

### Available Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run preview` - Preview production build

### Code Quality

- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Vite for fast builds

## 📝 License

MIT

## 🙏 Acknowledgments

Built with minimal dependencies for maximum performance and reliability.
