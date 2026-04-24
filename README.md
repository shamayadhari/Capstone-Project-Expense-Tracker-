# 💸 SpendWise AI — Smart Expense Insights Dashboard
> Capstone Project | React + Redux + Recharts | No external API needed!

## 🌟 Features
- 🔍 **Overspending Insights** — Rule-based alerts when you exceed budgets
- 📈 **Monthly Trend Prediction** — Linear regression to forecast next month's spending
- 🎯 **Budget vs Actual** — Visual comparison per category
- 🧠 **Auto-Category Suggestions** — Detects category from description (e.g. "Zomato" → Food)
- 📊 **Charts** — Bar, Line, Pie, Radar charts using Recharts
- 🌙 **Dark / Light Mode** — Persisted in localStorage
- 🔐 **Auth** — Signup / Login with protected routes
- 💾 **Persistent Data** — All data saved to localStorage (no backend needed)
- 🎭 **Demo Data** — Pre-loaded with 3 months of sample expenses

---

## 🛠️ Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 18 (Vite) |
| State | Redux Toolkit |
| Routing | React Router v6 |
| Charts | Recharts |
| Styling | Tailwind CSS + CSS Variables |
| Auth | Context API + localStorage |
| API | None (fully offline!) |

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
# Open http://localhost:5173

# 3. Build for production
npm run build
```

> ✅ No API key needed! Works completely offline with localStorage.

---

## 📁 Project Structure
```
src/
├── components/
│   └── Navbar.jsx               # Sticky nav with dark mode
├── pages/
│   ├── Dashboard.jsx            # Overview + charts
│   ├── Expenses.jsx             # Add/filter/delete expenses
│   ├── Budgets.jsx              # Set & track budgets
│   ├── Insights.jsx             # AI-like insights + predictions
│   ├── Login.jsx / Signup.jsx   # Auth pages
├── store/
│   ├── store.js                 # Redux store
│   └── expensesSlice.js         # Expenses + budgets state
├── context/
│   ├── ThemeContext.jsx          # Dark/light mode
│   └── AuthContext.jsx           # Auth state
├── utils/
│   ├── categories.js             # Category list + auto-suggest rules
│   └── insights.js               # Insight engine + prediction logic
├── App.jsx                       # Routes + protected routes
└── main.jsx                      # Entry point
```

---

## 🔒 Advanced Features Checklist
- [x] Authentication & protected routes (Context API)
- [x] Search + filter + sort on expenses
- [x] Dark mode toggle (localStorage persisted)
- [x] Dashboard with charts (bar, line, pie, radar)
- [x] Budget vs Actual comparison
- [x] Overspending insights (rule-based)
- [x] Monthly trend prediction (linear regression)
- [x] Auto-category suggestions (keyword rules)
- [x] Error handling
- [x] Demo data pre-loaded

---

## 🌐 Deploy to Vercel
```bash
npm run build
# Drag the dist/ folder to vercel.com
```

## 👤 Author
Your Name — Capstone Project
