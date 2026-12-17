

const VeloraStore = (() => {
  const PROMO_CODES = {
    INDIA15: { discountPct: 15, label: "15% India Special" },
    DIWALI20: { discountPct: 20, label: "20% Festive Offer" },
    BUDGET10: { discountPct: 10, label: "10% Smart Saver" },
    VELORA15: { discountPct: 15, label: "15% Welcome Offer" }
  };

  const FREE_DELIVERY_INR = 999;
  const DELIVERY_FEE_INR = 99;
  const SLIDER_STEP_INR = 100;

  const STORAGE_KEYS = {
    CART: "velora_in_cart_v1",
    WISHLIST: "velora_in_wishlist_v1",
    THEME: "velora_in_theme_v1"
  };

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const state = {
    allProducts: [],
    filteredProducts: [],
    categories: [], // { slug, label, count }
    brands: [],     // { name, count }
    apiSource: "live",
    isLoading: true,

    // Catalog Range Bounds in INR
    catalogMinInr: 0,
    catalogMaxInr: 150000,

    // Active Filters
    filters: {
      search: "",
      category: "all",
      brand: "all",
      minPriceInr: 0,
      maxPriceInr: 150000,
      minRating: 0,
      inStockOnly: false,
      sortBy: "price-asc" // Default Price: Low to High
    },

    viewMode: "grid", // 'grid' | 'list'
    currentPage: 1,
    pageSize: 12,

    theme: loadStorage(STORAGE_KEYS.THEME, "light"),
    cart: loadStorage(STORAGE_KEYS.CART, []), // [{ id, qty }]
    wishlist: loadStorage(STORAGE_KEYS.WISHLIST, []), // [id]
    activePromo: null
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function formatInr(amount) {
    return inrFormatter.format(Math.round(Number(amount) || 0));
  }

  function setProducts(products, source) {
    state.allProducts = products;
    state.apiSource = source;
    state.isLoading = false;

    const prices = products.map((p) => p.priceInr);
    const minP = prices.length ? Math.floor(Math.min(...prices) / 50) * 50 : 0;
    const maxP = prices.length ? Math.ceil(Math.max(...prices) / 100) * 100 : 150000;

    state.catalogMinInr = Math.max(0, minP);
    state.catalogMaxInr = Math.max(1000, maxP);
    state.filters.minPriceInr = state.catalogMinInr;
    state.filters.maxPriceInr = state.catalogMaxInr;

    const catMap = new Map();
    const brandMap = new Map();
    
    products.forEach((p) => {
      const existingCat = catMap.get(p.categorySlug) || {
        slug: p.categorySlug,
        label: p.categoryLabel,
        count: 0
      };
      existingCat.count += 1;
      catMap.set(p.categorySlug, existingCat);

      const bName = p.brand || "Velora India";
      brandMap.set(bName, (brandMap.get(bName) || 0) + 1);
    });

    state.categories = Array.from(catMap.values()).sort((a, b) => b.count - a.count);
    state.brands = Array.from(brandMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    applyFiltersAndSort();
  }

  function applyFiltersAndSort() {
    const { search, category, brand, minPriceInr, maxPriceInr, minRating, inStockOnly, sortBy } = state.filters;
    const query = search.trim().toLowerCase();

    const matched = state.allProducts.filter((product) => {
      if (category !== "all" && product.categorySlug !== category) return false;
      if (brand !== "all" && product.brand !== brand) return false;

      // Strict INR budget check
      if (product.priceInr < minPriceInr || product.priceInr > maxPriceInr) {
        return false;
      }

      if (minRating > 0 && product.rating < minRating) return false;
      if (inStockOnly && product.stock <= 0) return false;

      if (query) {
        const haystack = `${product.title} ${product.brand} ${product.categoryLabel} ${product.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    matched.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.priceInr - b.priceInr || b.rating - a.rating;
        case "price-desc":
          return b.priceInr - a.priceInr || b.rating - a.rating;
        case "rating-desc":
          return b.rating - a.rating || a.priceInr - b.priceInr;
        case "discount-desc":
          return b.discountPercentage - a.discountPercentage || a.priceInr - b.priceInr;
        case "name-asc":
          return a.title.localeCompare(b.title);
        case "name-desc":
          return b.title.localeCompare(a.title);
        case "featured":
        default:
          return b.rating * (1 + b.discountPercentage / 100) - a.rating * (1 + a.discountPercentage / 100);
      }
    });

    state.filteredProducts = matched;
    const totalPages = Math.max(1, Math.ceil(matched.length / state.pageSize));
    if (state.currentPage > totalPages) {
      state.currentPage = 1;
    }
  }

  function updateFilter(patch, resetPage = true) {
    Object.assign(state.filters, patch);
    if (resetPage) state.currentPage = 1;
    applyFiltersAndSort();
  }

  function resetAllFilters() {
    state.filters = {
      search: "",
      category: "all",
      brand: "all",
      minPriceInr: state.catalogMinInr,
      maxPriceInr: state.catalogMaxInr,
      minRating: 0,
      inStockOnly: false,
      sortBy: "price-asc"
    };
    state.currentPage = 1;
    applyFiltersAndSort();
  }

  function getPaginatedProducts() {
    const start = (state.currentPage - 1) * state.pageSize;
    return state.filteredProducts.slice(start, start + state.pageSize);
  }

  function getProductById(id) {
    return state.allProducts.find((p) => Number(p.id) === Number(id)) || null;
  }

  // Cart Operations
  function addToCart(productId, qty = 1) {
    const product = getProductById(productId);
    if (!product || product.stock <= 0) return false;

    const existing = state.cart.find((item) => Number(item.id) === Number(productId));
    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
    } else {
      state.cart.push({ id: Number(productId), qty: Math.min(product.stock, qty) });
    }
    saveStorage(STORAGE_KEYS.CART, state.cart);
    return true;
  }

  function updateCartQty(productId, delta) {
    const item = state.cart.find((c) => Number(c.id) === Number(productId));
    if (!item) return;
    const product = getProductById(productId);
    const maxStock = product ? product.stock : 99;
    const nextQty = item.qty + delta;

    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    item.qty = Math.min(maxStock, nextQty);
    saveStorage(STORAGE_KEYS.CART, state.cart);
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((c) => Number(c.id) !== Number(productId));
    saveStorage(STORAGE_KEYS.CART, state.cart);
  }

  function clearCart() {
    state.cart = [];
    state.activePromo = null;
    saveStorage(STORAGE_KEYS.CART, state.cart);
  }

  function applyPromoCode(code) {
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) {
      state.activePromo = null;
      return { valid: false, message: "Enter a promo code." };
    }
    const found = PROMO_CODES[clean];
    if (!found) {
      return { valid: false, message: "Invalid code. Try INDIA15, DIWALI20, or BUDGET10." };
    }
    state.activePromo = { code: clean, ...found };
    return { valid: true, message: `${found.label} applied!` };
  }

  function getCartMetrics() {
    const items = state.cart
      .map((entry) => {
        const product = getProductById(entry.id);
        return product ? { product, qty: entry.qty } : null;
      })
      .filter(Boolean);

    const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotalInr = items.reduce((sum, i) => sum + i.product.priceInr * i.qty, 0);
    const discountPct = state.activePromo ? state.activePromo.discountPct : 0;
    const discountInr = Math.round(subtotalInr * (discountPct / 100));
    const discountedSubtotal = Math.max(0, subtotalInr - discountInr);
    const qualifiesFreeShipping = discountedSubtotal >= FREE_DELIVERY_INR || totalItems === 0;
    const shippingInr = qualifiesFreeShipping ? 0 : DELIVERY_FEE_INR;
    const totalInr = discountedSubtotal + shippingInr;
    const shippingProgressPct = Math.min(100, Math.round((discountedSubtotal / FREE_DELIVERY_INR) * 100));
    const remainingForFreeShippingInr = Math.max(0, FREE_DELIVERY_INR - discountedSubtotal);

    return {
      items,
      totalItems,
      subtotalInr,
      discountInr,
      shippingInr,
      totalInr,
      qualifiesFreeShipping,
      shippingProgressPct,
      remainingForFreeShippingInr,
      freeShippingThresholdInr: FREE_DELIVERY_INR
    };
  }

  // Wishlist Operations
  function toggleWishlist(productId) {
    const idNum = Number(productId);
    const idx = state.wishlist.indexOf(idNum);
    let added = false;
    if (idx === -1) {
      state.wishlist.push(idNum);
      added = true;
    } else {
      state.wishlist.splice(idx, 1);
    }
    saveStorage(STORAGE_KEYS.WISHLIST, state.wishlist);
    return added;
  }

  function isWishlisted(productId) {
    return state.wishlist.includes(Number(productId));
  }

  function isInCart(productId) {
    return state.cart.some((item) => Number(item.id) === Number(productId));
  }

  function setTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    saveStorage(STORAGE_KEYS.THEME, state.theme);
  }

  return {
    state,
    SLIDER_STEP_INR,
    formatInr,
    setProducts,
    updateFilter,
    resetAllFilters,
    getPaginatedProducts,
    getProductById,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
    getCartMetrics,
    toggleWishlist,
    isWishlisted,
    isInCart,
    setTheme
  };
})();
