import { createSlice } from '@reduxjs/toolkit'
import { DEFAULT_BUDGETS } from '../utils/categories'

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback }
  catch { return fallback }
}

const save = (key, val) => localStorage.setItem(key, JSON.stringify(val))

// Seed demo data for first-time users
const DEMO_EXPENSES = [
  { id: 1, description: 'Zomato order', amount: 450, category: 'food', date: '2026-05-03' },
  { id: 2, description: 'Uber ride to office', amount: 180, category: 'transport', date: '2026-05-05' },
  { id: 3, description: 'Netflix subscription', amount: 649, category: 'entertainment', date: '2026-05-01' },
  { id: 4, description: 'Electricity bill', amount: 1800, category: 'bills', date: '2026-05-07' },
  { id: 5, description: 'Amazon shopping', amount: 2300, category: 'shopping', date: '2026-05-10' },
  { id: 6, description: 'Gym membership', amount: 1200, category: 'health', date: '2026-05-01' },
  { id: 7, description: 'Swiggy dinner', amount: 380, category: 'food', date: '2026-05-12' },
  { id: 8, description: 'Metro card recharge', amount: 500, category: 'transport', date: '2026-05-08' },
  { id: 9, description: 'Udemy course', amount: 499, category: 'education', date: '2026-05-14' },
  { id: 10, description: 'Cafe coffee', amount: 220, category: 'food', date: '2026-05-15' },
  { id: 11, description: 'House rent', amount: 12000, category: 'rent', date: '2026-05-01' },
  { id: 12, description: 'Petrol', amount: 800, category: 'transport', date: '2026-05-09' },
  // Previous month
  { id: 13, description: 'Zomato', amount: 600, category: 'food', date: '2026-04-10' },
  { id: 14, description: 'Uber', amount: 340, category: 'transport', date: '2026-04-12' },
  { id: 15, description: 'Shopping', amount: 3200, category: 'shopping', date: '2026-04-18' },
  { id: 16, description: 'Electricity', amount: 1600, category: 'bills', date: '2026-04-05' },
  { id: 17, description: 'House rent', amount: 12000, category: 'rent', date: '2026-04-01' },
  { id: 18, description: 'Movies', amount: 500, category: 'entertainment', date: '2026-04-20' },
  // Two months ago
  { id: 19, description: 'Food delivery', amount: 1200, category: 'food', date: '2026-03-15' },
  { id: 20, description: 'Transport', amount: 900, category: 'transport', date: '2026-03-20' },
  { id: 21, description: 'Bills', amount: 2100, category: 'bills', date: '2026-03-05' },
  { id: 22, description: 'Entertainment', amount: 800, category: 'entertainment', date: '2026-03-25' },
  { id: 23, description: 'Shopping', amount: 1800, category: 'shopping', date: '2026-03-18' },
  { id: 24, description: 'Rent', amount: 12000, category: 'rent', date: '2026-03-01' },
]

const expensesSlice = createSlice({
  name: 'expenses',
  initialState: {
    items: load('sw-expenses', []),
    budgets: load('sw-budgets', DEFAULT_BUDGETS),
    filterMonth: '',
    filterCategory: '',
    sortBy: 'date-desc',
  },
  reducers: {
    addExpense: (state, { payload }) => {
      state.items.unshift({ ...payload, id: Date.now() })
      save('sw-expenses', state.items)
    },
    deleteExpense: (state, { payload }) => {
      state.items = state.items.filter(e => e.id !== payload)
      save('sw-expenses', state.items)
    },
    updateExpense: (state, { payload }) => {
      const idx = state.items.findIndex(e => e.id === payload.id)
      if (idx !== -1) state.items[idx] = payload
      save('sw-expenses', state.items)
    },
    setBudget: (state, { payload: { category, amount } }) => {
      state.budgets[category] = amount
      save('sw-budgets', state.budgets)
    },
    setFilterMonth: (state, { payload }) => { state.filterMonth = payload },
    setFilterCategory: (state, { payload }) => { state.filterCategory = payload },
    setSortBy: (state, { payload }) => { state.sortBy = payload },
  },
})

export const { addExpense, deleteExpense, updateExpense, setBudget, setFilterMonth, setFilterCategory, setSortBy } = expensesSlice.actions
export default expensesSlice.reducer
