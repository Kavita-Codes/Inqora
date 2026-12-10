# Product Requirements Document (PRD) — Inqora

## 1. Product Overview
- **Product Name:** Inqora
- **Tagline:** Unified Multisearch Workspace
- **Core Purpose:** Inqora lets users search across multiple sources and content types (All, Web, News, Videos, Research/Docs) from a single clean interface, save/bookmark searches, track search history, and unlock unlimited multisearch capabilities through paid memberships (**1 Month**, **6 Months**, **1 Year**) powered by Razorpay.

## 2. Design System & Visual Aesthetic
- **Theme:** Strictly Light Theme (clean, calm, high-craft editorial SaaS aesthetic—avoid dark mode defaults, heavy neon gradients, glowing orbs, or cluttered widgets).
- **Color Palette:**
  - Page Background: `#FFFFFF`
  - Subtle Surface / Card Tint: `#F8FAFC`
  - Primary Ink (Headings & Main Text): `#0F172A`
  - Secondary Text: `#475569`
  - Muted Metadata / Placeholders: `#94A3B8`
  - Hairline Borders: `1px solid #E2E8F0`
  - Primary Brand Accent (Sky Blue): `#0284C7` (Hover: `#0369A1`, Soft Tint: `#E0F2FE`)
  - Secondary Brand Accent (Light Purple): `#7C3AED` (Soft Surface Tint: `#EDE9FE`, Border Tint: `#DDD6FE`)
- **Typography:** Clean geometric sans-serif (`Plus Jakarta Sans` or `Inter`), crisp hierarchy, generous whitespace, rounded corners (`10px`–`14px`).

## 3. Tech Stack & Architecture
- **Frontend (`client/`):** React.js (Vite), React Router DOM, Tailwind CSS, Lucide React icons, Axios.
- **Backend (`server/`):** Node.js, Express.js, Mongoose (MongoDB Atlas), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `razorpay`, `crypto`, `dotenv`, `cors`.
- **Database:** MongoDB Atlas.
- **Payment Gateway:** Razorpay Standard Checkout (INR).

## 4. Frontend Pages & Functional Specifications (Build First)
Build all pages with realistic interactive states, loading skeletons, empty states, toast notifications, and mobile responsiveness:

1. **Navbar & Layout Shell (Global):**
   - Sticky 64px top navigation bar with `1px solid #E2E8F0` bottom border.
   - Left: Custom minimal SVG logo + **Inqora** wordmark.
   - Center/Right: Links for `Multisearch` (`/`), `Pricing` (`/pricing`), `Saved` (`/saved`), `Account` (`/account`), and `Sign In` / User Profile pill with active plan badge.
2. **Home / Multisearch Hub (`/`):**
   - Centered search hero with generous whitespace and clear headline.
   - Spacious multisearch input bar with keyboard submit (`Enter`), clear button, source selector pills (`All`, `Web`, `News`, `Videos`, `Research`), and solid Sky Blue (`#0284C7`) `Search` CTA.
   - Quick-start trending/suggested search chips and recent searches preview row styled with subtle light-purple (`#EDE9FE`) tags.
   - Clean feature strip explaining multi-source aggregation without clutter.
3. **Multisearch Results Page (`/search`):**
   - Sticky compact search bar at top preserving active query and source filter tabs (`All`, `Web`, `News`, `Videos`, `Research`) with result counts.
   - Free-tier usage indicator pill (e.g., `7/10 free searches left today` vs `Pro Unlimited` badge in light purple).
   - Clean result cards displaying source favicon/badge, domain URL, clickable title, 2-line summary snippet, published timestamp, and a bookmark toggle button (turns soft purple `#EDE9FE` / `#7C3AED` when saved).
   - Side/top summary panel or filter bar (Sort by Relevance / Recent) and clean pagination.
4. **Authentication Page (`/auth`):**
   - Clean centered auth card with smooth tab toggle between **Sign In** and **Create Account**.
   - Inputs: Full Name (Sign Up), Email Address, Password (with show/hide toggle), inline validation messages, and Sky Blue submit button.
   - Light-purple info callout highlighting free daily multisearch access and synced bookmarks.
5. **Membership & Pricing Page (`/pricing`):**
   - Clear header explaining Inqora Pro benefits (Unlimited multisearch, parallel source querying, unlimited saved bookmarks, ad-free workspace).
   - Three side-by-side plan cards:
     - **1 Month Plan:** ₹199 / 30 days
     - **6 Months Plan:** ₹899 / 180 days
     - **1 Year Plan:** ₹1,499 / 365 days (Highlighted subtly with light-purple `#EDE9FE` surface tint and `Best Value` badge)
   - Each card has 4–5 crisp checkmarked features and a Sky Blue `Choose Plan` button leading to `/checkout?plan=...`.
6. **Checkout Confirmation Page (`/checkout`):**
   - Displays selected plan (`1 Month`, `6 Months`, or `1 Year`), validity period, calculated activation & expiry dates, user account details, and total INR amount.
   - Primary Sky Blue `Pay with Razorpay` button (triggers Razorpay modal in Phase 3; shows clean interactive preview/handler in Phase 2) and `Change Plan` link.
7. **User Dashboard & Account Page (`/account`):**
   - Profile header with user name, email, and Logout button.
   - Membership Status Card: Displays current plan (`Free`, `1 Month`, `6 Months`, or `1 Year`), active status pill, start date, expiry date, remaining days, and `Upgrade / Renew` CTA.
   - Tabbed section for **Recent Search History** (with re-run & delete actions) and **Billing & Payment Receipts** table (Order ID, Plan, Amount, Date, Status).
8. **Saved Searches & Bookmarks Page (`/saved`):**
   - Header with saved items count badge in light purple and real-time search/filter input.
   - Clean list of saved queries and bookmarked search results with source tags, saved timestamp, `Open / Re-run` action, and `Remove` button.
   - Polished empty state when no items are saved yet.
9. **404 Not Found Page (`*`):**
   - Minimal centered page with light-purple `404` badge and Sky Blue button back to `/`.

## 5. Backend & Database Specifications (Build After Frontend)

### 5.1 Folder Structure
```text
inqora/
├── prd.md
├── client/          # React + Vite + Tailwind frontend
└── server/          # Node.js + Express + Mongoose backend
    ├── config/      # DB connection & Razorpay instance
    ├── models/      # User.js, Payment.js, SearchHistory.js, SavedItem.js
    ├── middleware/  # authMiddleware.js, errorMiddleware.js
    ├── routes/      # authRoutes.js, searchRoutes.js, paymentRoutes.js, userRoutes.js
    ├── controllers/ # Business logic for auth, multisearch, payments, history
    ├── .env.example
    └── server.js
```
### 5.2 MongoDB Atlas Schemas (server/models/)
User: name, email (unique), passwordHash, membership: { plan: 'free' | '1_month' | '6_months' | '1_year', status: 'active' | 'expired', startDate: Date, endDate: Date }, dailySearchCount: Number, lastSearchDate: Date, timestamps: true.

Payment: userId (ref User), plan, amount (in paise), currency (INR), razorpayOrderId, razorpayPaymentId, razorpaySignature, status (created | paid | failed), timestamps: true.

SearchHistory: userId (ref User), query, sourceFilter, resultCount, timestamps: true.

SavedItem: userId (ref User), title, url, snippet, source, query, timestamps: true.

### 5.3 Backend API Endpoints (server/routes/)
POST /api/auth/register — Register user, hash password, return JWT + user profile.

POST /api/auth/login — Verify credentials, return JWT + user profile.

GET /api/auth/me — Protected route returning user profile and auto-checked membership expiry status.

GET /api/search?q=&source= — Aggregates multisearch results across Web, News, Videos, and Research sources concurrently (Promise.allSettled), enforces daily limit (10/day) for free users and unlimited for active paid members, and logs history for authenticated users.

GET /api/user/history & DELETE /api/user/history/:id — Manage search history.

GET /api/user/saved, POST /api/user/saved, DELETE /api/user/saved/:id — Manage saved bookmarks.

GET /api/payments/history — Fetch user's payment receipts.

POST /api/payments/create-order — Protected route; validates plan (1_month: 19900, 6_months: 89900, 1_year: 149900 paise) server-side, creates Razorpay order, stores pending record in Payment.

POST /api/payments/verify — Protected route; verifies HMAC SHA256 signature (razorpay_order_id + "|" + razorpay_payment_id) using RAZORPAY_KEY_SECRET, marks payment paid, and activates/extends user membership (+30, +180, or +365 days).

## 6. Step-by-Step Build Checklist for Agent
Step 1: Save this entire document as prd.md in the root folder.

Step 2: Initialize client/ (React + Vite + Tailwind CSS) and build all 9 frontend pages, reusable components, auth context, and realistic mock/service layer so the entire UI works smoothly end-to-end. Confirm with me once the frontend is ready.

Step 3: Initialize server/ (Express + Mongoose + Razorpay SDK), create .env.example, and implement all models, middleware, controllers, and routes.

Step 4: Pause and ask me for MONGO_URI, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (and any optional search API key), then connect frontend services to live backend APIs and verify end-to-end flows.
