export const PLANS = {
  '1_month': { plan: '1_month', days: 30, amount: 19900, currency: 'INR' },
  '6_months': { plan: '6_months', days: 180, amount: 89900, currency: 'INR' },
  '1_year': { plan: '1_year', days: 365, amount: 149900, currency: 'INR' }
}

export const FREE_DAILY_LIMIT = 10

export const getPlan = (id) => PLANS[id] || null
