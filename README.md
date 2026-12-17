# VELORA India — Modern API-Driven E-Commerce Storefront (₹ INR)

A responsive, portfolio-ready Indian e-commerce web application built strictly with **HTML5, CSS3, Bootstrap 5.3, and Vanilla JavaScript (ES6+)** — no build tools or frontend frameworks required.

## Key Features

- **100% India INR (`₹`) Pricing**: All product prices, GST-inclusive totals, delivery thresholds (`Free delivery above ₹999`), and Indian Rupee (`en-IN`) formatting.
- **Live Free JSON API Integration (`DummyJSON`)**: Fetches 100+ real products with images, discounts, ratings, stock levels, shipping/warranty info, and verified reviews, paired with an automatic offline fallback dataset.
- **Client Budget Filtering Engine (`₹`)**:
  - Dual-handle price range slider + direct numeric Min/Max inputs
  - Indian quick budget presets (`Under ₹999`, `Under ₹2,499`, `Under ₹4,999`, `Under ₹24,999`, `All Budgets`)
  - Live product matching strictly bounded by the client's chosen INR budget
- **Instant Sorting & Search**:
  - Default **Price: Low to High**, plus High to Low, Featured, Top Rated, Biggest Discount, and Name A–Z / Z–A
  - Debounced search across product name, brand, category, and description
  - Category quick strip, brand filter, minimum rating filter, in-stock toggle, and removable active filter chips
- **India-Focused Checkout & Shopping Experience**:
  - Product Quick View modal with image gallery, reviews, and quantity selector
  - Persistent Shopping Bag drawer with pan-India free delivery progress bar and Indian promo codes (`INDIA15`, `DIWALI20`, `BUDGET10`)
  - Saved Wishlist drawer with one-click Move to Bag
  - Express Checkout modal with 10-digit Indian mobile validation, State selector, 6-digit PIN code validation, and **UPI / Card & RuPay / Cash on Delivery** options
  - Light & Dark theme toggle, Grid / List view toggle, and pagination

## Project Structure

```text
├── index.html          # Semantic Bootstrap 5.3 India storefront layout & modals
├── css/
│   └── styles.css      # Editorial UI tokens, dual slider, skeletons & dark theme
├── js/
│   ├── api.js          # DummyJSON fetch with INR normalization & offline fallback
│   ├── store.js        # State management, INR budget filter, sorting & cart metrics
│   ├── ui.js           # Safe DOM rendering templates & toast notifications
│   └── app.js          # Event controller, modal gallery & Indian checkout workflow
└── README.md
```

## Running Locally

Open `index.html` directly in any modern browser, or serve it with a static server:

```bash
python -m http.server 8080
```
