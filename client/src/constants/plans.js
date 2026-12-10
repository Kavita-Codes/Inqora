export const PLANS = {
  '1_month': {
    id: '1_month',
    label: '1 Month',
    shortLabel: '1 Month',
    cadence: 'Monthly',
    price: 199,
    amountPaise: 19900,
    days: 30,
    durationLabel: '1 month (30 days)',
    perMonth: '₹199/mo',
    badge: null,
    highlight: false,
    features: [
      'Unlimited daily multisearch queries',
      'Parallel Web, News, Videos & Research',
      'Synced saved bookmarks & collections',
      '90-day searchable query history'
    ]
  },
  '6_months': {
    id: '6_months',
    label: '6 Months',
    shortLabel: '6 Months',
    cadence: 'Semi-annual',
    price: 899,
    amountPaise: 89900,
    days: 180,
    durationLabel: '6 months (180 days)',
    perMonth: '₹150/mo',
    savings: 'Save 25% vs. monthly',
    badge: null,
    highlight: false,
    features: [
      'Everything in the 1 Month plan',
      'Save 25% vs. monthly billing',
      'Unlimited saved history retention',
      'Priority source indexing queue'
    ]
  },
  '1_year': {
    id: '1_year',
    label: '1 Year',
    shortLabel: '1 Year',
    cadence: 'Annual',
    price: 1499,
    amountPaise: 149900,
    days: 365,
    durationLabel: '12 months (365 days)',
    perMonth: '₹125/mo',
    savings: 'Save 37% vs. monthly',
    badge: 'Best Value',
    highlight: true,
    features: [
      'Unlimited parallel multisearch',
      'Save 37% vs. monthly billing',
      'Academic & research paper indexing',
      'Unlimited saved history & exports',
      'Early access to new source connectors'
    ]
  }
}

export const PLAN_ORDER = ['1_month', '6_months', '1_year']

export const PLAN_LABELS = {
  free: 'Free',
  '1_month': '1 Month',
  '6_months': '6 Months',
  '1_year': '1 Year'
}

export const FREE_DAILY_LIMIT = 10

export const getPlan = (id) => PLANS[id] || null
