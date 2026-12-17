# VELORA India — React + Vite E-Commerce Storefront (₹ INR)

A responsive, portfolio-ready Indian e-commerce web application built with **React 18, Vite, Bootstrap 5.3, and Swiper 11**.

## Key Features

- **100% India INR (`₹`) Pricing**: All product prices, GST-inclusive totals, delivery thresholds (`Free delivery above ₹999`), and Indian Rupee (`en-IN`) formatting.
- **Live Free JSON API Integration (`DummyJSON`)**: Fetches 100+ real products with images, discounts, ratings, stock levels, shipping/warranty info, and verified reviews, paired with an automatic offline fallback dataset.
- **Hero Product Swiper**: Full-width responsive `swiper/react` showcase (`1 / 2 / 3` slides) with smooth autoplay, pause-on-hover, Quick View, and synced cart state.
- **Client Budget Filtering Engine (`₹`)**:
  - Dual-handle price range slider + direct numeric Min/Max inputs
  - Indian quick budget presets (`≤ ₹999`, `≤ ₹2,499`, `≤ ₹4,999`, `≤ ₹24,999`, `Any`)
  - Default **Price: Low to High** sorting plus High to Low, Featured, Top Rated, Biggest Discount, and Name A–Z / Z–A
- **Synced Add to Cart & Payment Checkout UI**:
  - Product cards start at `+ Add`, switch to `✓ Added to Cart` (`disabled`) when in cart, persist across page refreshes via `localStorage`, and revert to `+ Add` immediately when removed from cart
  - Two-column `payment`-styled Cart Drawer & Express Checkout Modal (`MasterCard`, `VISA`, `RuPay`, `UPI`, `Cash on Delivery`, 10-digit `+91` mobile, 6-digit PIN code validation, and instant order receipt)
  - Light & Dark theme toggle, Wishlist drawer, Quick View modal, Grid/List toggle, and pagination

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/styles.css
    ├── services/api.js
    ├── utils/format.js
    ├── context/StoreContext.jsx
    └── components/
        ├── Navbar.jsx
        ├── HeroSwiper.jsx
        ├── CategoryStrip.jsx
        ├── FilterPanel.jsx
        ├── ProductCard.jsx
        ├── CatalogSection.jsx
        ├── FeaturesSection.jsx
        ├── Footer.jsx
        ├── PaymentCartItem.jsx
        ├── MobileFiltersDrawer.jsx
        ├── CartDrawer.jsx
        ├── WishlistDrawer.jsx
        ├── ProductDetailModal.jsx
        ├── CheckoutModal.jsx
        ├── ToastContainer.jsx
        └── ScrollTopButton.jsx
```

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
