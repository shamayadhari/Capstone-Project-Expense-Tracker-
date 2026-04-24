import { getCategoryById, DEFAULT_BUDGETS } from './categories'

// Group expenses by month key "YYYY-MM"
export function groupByMonth(expenses) {
  const map = {}
  expenses.forEach(e => {
    const key = e.date.slice(0, 7)
    if (!map[key]) map[key] = []
    map[key].push(e)
  })
  return map
}

// Group expenses by category for a given list
export function groupByCategory(expenses) {
  const map = {}
  expenses.forEach(e => {
    if (!map[e.category]) map[e.category] = 0
    map[e.category] += e.amount
  })
  return map
}

// Generate monthly totals array for charts
export function getMonthlyTotals(expenses) {
  const grouped = groupByMonth(expenses)
  return Object.entries(grouped)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, exps]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      total: exps.reduce((s, e) => s + e.amount, 0),
      count: exps.length,
    }))
}

// Simple linear regression for trend prediction
function linearRegression(values) {
  const n = values.length
  if (n < 2) return values[values.length - 1] || 0
  const xMean = (n - 1) / 2
  const yMean = values.reduce((a, b) => a + b, 0) / n
  let num = 0, den = 0
  values.forEach((y, x) => {
    num += (x - xMean) * (y - yMean)
    den += (x - xMean) ** 2
  })
  const slope = den ? num / den : 0
  const intercept = yMean - slope * xMean
  return Math.max(0, Math.round(slope * n + intercept))
}

// Predict next month spending
export function predictNextMonth(expenses) {
  const monthly = getMonthlyTotals(expenses)
  if (monthly.length < 2) return null
  const values = monthly.map(m => m.total)
  const predicted = linearRegression(values)
  const lastMonth = values[values.length - 1]
  const change = lastMonth ? ((predicted - lastMonth) / lastMonth * 100).toFixed(1) : 0
  return { predicted, change, trend: change > 0 ? 'up' : 'down' }
}

// Generate AI-like overspending insights
export function generateInsights(expenses, budgets) {
  const insights = []
  const thisMonth = new Date().toISOString().slice(0, 7)
  const thisMonthExp = expenses.filter(e => e.date.startsWith(thisMonth))
  const catSpend = groupByCategory(thisMonthExp)
  const totalThisMonth = Object.values(catSpend).reduce((a, b) => a + b, 0)

  // Overspending insights
  Object.entries(catSpend).forEach(([cat, spent]) => {
    const budget = budgets[cat] || DEFAULT_BUDGETS[cat] || 2000
    const pct = (spent / budget * 100).toFixed(0)
    const catInfo = getCategoryById(cat)
    if (spent > budget) {
      insights.push({
        type: 'danger',
        icon: '🚨',
        title: `Overspent on ${catInfo.label}`,
        message: `You've spent ₹${spent.toLocaleString('en-IN')} — ${pct}% of your ₹${budget.toLocaleString('en-IN')} budget. Consider cutting back.`,
        category: cat,
      })
    } else if (spent > budget * 0.8) {
      insights.push({
        type: 'warning',
        icon: '⚠️',
        title: `Approaching limit: ${catInfo.label}`,
        message: `You're at ${pct}% of your ${catInfo.label} budget. Only ₹${(budget - spent).toLocaleString('en-IN')} left.`,
        category: cat,
      })
    }
  })

  // Top spending category
  const sorted = Object.entries(catSpend).sort((a, b) => b[1] - a[1])
  if (sorted.length > 0) {
    const [topCat, topAmt] = sorted[0]
    const topPct = totalThisMonth ? (topAmt / totalThisMonth * 100).toFixed(0) : 0
    insights.push({
      type: 'info',
      icon: '📊',
      title: `Biggest spend: ${getCategoryById(topCat).label}`,
      message: `${topPct}% of this month's total (₹${topAmt.toLocaleString('en-IN')}) went to ${getCategoryById(topCat).label}.`,
      category: topCat,
    })
  }

  // Frequent small transactions
  const smallTxns = thisMonthExp.filter(e => e.amount < 200)
  if (smallTxns.length >= 5) {
    const smallTotal = smallTxns.reduce((s, e) => s + e.amount, 0)
    insights.push({
      type: 'tip',
      icon: '💡',
      title: 'Small expenses adding up',
      message: `You have ${smallTxns.length} transactions under ₹200 totaling ₹${smallTotal.toLocaleString('en-IN')} this month. These micro-spends can sneak up on you!`,
    })
  }

  // Good saving insight
  const goodCats = Object.entries(catSpend).filter(([cat, spent]) => {
    const budget = budgets[cat] || DEFAULT_BUDGETS[cat] || 2000
    return spent < budget * 0.5
  })
  if (goodCats.length > 0) {
    insights.push({
      type: 'success',
      icon: '✅',
      title: 'Great budgeting!',
      message: `You're well within budget for ${goodCats.map(([c]) => getCategoryById(c).label).join(', ')}. Keep it up!`,
    })
  }

  if (insights.length === 0) {
    insights.push({
      type: 'info',
      icon: '🎯',
      title: 'Looking good!',
      message: 'No spending alerts this month. Add more expenses to get detailed insights.',
    })
  }

  return insights
}
