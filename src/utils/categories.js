// Rule-based auto-categorization engine
export const CATEGORIES = [
  { id: 'food',        label: 'Food & Dining',    emoji: '🍔', color: '#ff8c42' },
  { id: 'transport',  label: 'Transport',         emoji: '🚗', color: '#7c5cff' },
  { id: 'shopping',   label: 'Shopping',          emoji: '🛍️', color: '#ff5c7c' },
  { id: 'bills',      label: 'Bills & Utilities', emoji: '💡', color: '#ffb800' },
  { id: 'health',     label: 'Health',            emoji: '💊', color: '#00e5a0' },
  { id: 'entertainment', label: 'Entertainment',  emoji: '🎮', color: '#00b4d8' },
  { id: 'education',  label: 'Education',         emoji: '📚', color: '#5e60ce' },
  { id: 'travel',     label: 'Travel',            emoji: '✈️', color: '#48cae4' },
  { id: 'rent',       label: 'Rent & Housing',    emoji: '🏠', color: '#e76f51' },
  { id: 'other',      label: 'Other',             emoji: '📦', color: '#adb5bd' },
]

const RULES = [
  { keywords: ['zomato','swiggy','restaurant','cafe','pizza','burger','food','lunch','dinner','breakfast','chai','coffee','eat','biryani','dhaba','canteen'], category: 'food' },
  { keywords: ['uber','ola','metro','bus','auto','taxi','petrol','fuel','diesel','parking','toll','rapido','train','ticket'], category: 'transport' },
  { keywords: ['amazon','flipkart','myntra','clothes','shirt','shoes','watch','shopping','mall','buy','order','purchase','ajio'], category: 'shopping' },
  { keywords: ['electricity','water','wifi','internet','broadband','phone','mobile','recharge','rent','maintenance','society','gas'], category: 'bills' },
  { keywords: ['doctor','hospital','medicine','pharmacy','chemist','medical','health','gym','fitness','yoga','clinic'], category: 'health' },
  { keywords: ['netflix','spotify','prime','hotstar','movie','cinema','game','pubg','steam','subscription','concert','show'], category: 'entertainment' },
  { keywords: ['course','book','udemy','college','fee','tuition','coaching','class','school','exam'], category: 'education' },
  { keywords: ['hotel','flight','airbnb','trip','travel','vacation','holiday','tour','visa'], category: 'travel' },
  { keywords: ['rent','pg','hostel','flat','house','apartment','deposit'], category: 'rent' },
]

export function autoSuggestCategory(description) {
  const lower = description.toLowerCase()
  for (const rule of RULES) {
    if (rule.keywords.some(k => lower.includes(k))) {
      return rule.category
    }
  }
  return 'other'
}

export function getCategoryById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1]
}

// Budget defaults per category (monthly, in ₹)
export const DEFAULT_BUDGETS = {
  food: 5000, transport: 2000, shopping: 3000, bills: 3000,
  health: 1500, entertainment: 1500, education: 2000,
  travel: 3000, rent: 10000, other: 2000,
}
