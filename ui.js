/**
 * ui.js — Pure DOM Rendering Templates & Reusable Visual Components
 */

const VeloraUI = (() => {
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.4 ? 1 : 0;
    const empty = Math.max(0, 5 - full - half);
    return (
      '<i class="bi bi-star-fill"></i>'.repeat(full) +
      '<i class="bi bi-star-half"></i>'.repeat(half) +
      '<i class="bi bi-star"></i>'.repeat(empty)
    );
  }

  function renderSkeletons(container, count = 8) {
    const cards = Array.from({ length: count })
      .map(
        () => `
        <div class="col-12 col-sm-6 col-xl-4">
          <div class="skeleton-card h-100">
            <div class="skeleton-box mb-3" style="height: 190px;"></div>
            <div class="skeleton-box mb-2" style="height: 14px; width: 40%;"></div>
            <div class="skeleton-box mb-2" style="height: 20px; width: 85%;"></div>
            <div class="skeleton-box mb-3" style="height: 14px; width: 65%;"></div>
            <div class="d-flex justify-content-between align-items-center mt-auto">
              <div class="skeleton-box" style="height: 26px; width: 35%;"></div>
              <div class="skeleton-box" style="height: 36px; width: 42%; border-radius: 999px;"></div>
            </div>
          </div>
        </div>`
      )
      .join("");
    container.innerHTML = cards;
  }

  function buildFilterPanelMarkup(prefix) {
    const { categories, brands, filters, catalogMinInr, catalogMaxInr } = VeloraStore.state;
    const minBound = catalogMinInr;
    const maxBound = catalogMaxInr;
    const curMin = Math.max(minBound, Math.round(filters.minPriceInr));
    const curMax = Math.min(maxBound, Math.round(filters.maxPriceInr));

    const presetsInr = [999, 2499, 4999, 24999];

    return `
      <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-subtle">
        <h6 class="fw-bold mb-0"><i class="bi bi-funnel-fill text-accent me-2"></i>Smart Filters</h6>
        <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold reset-filters-trigger">Reset all</button>
      </div>

      <!-- Client Budget Section (INR) -->
      <div class="mb-4">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <label class="small fw-bold text-uppercase tracking-wider">Client Budget</label>
          <span class="badge bg-accent-soft text-accent fw-semibold" id="${prefix}BudgetLabel">
            ${escapeHtml(VeloraStore.formatInr(filters.minPriceInr))} – ${escapeHtml(VeloraStore.formatInr(filters.maxPriceInr))}
          </span>
        </div>

        <div class="range-slider-container mb-2">
          <div class="range-track-bg"></div>
          <div class="range-track-fill" id="${prefix}RangeFill"></div>
          <input type="range" class="dual-range-input budget-range-min" data-prefix="${prefix}"
                 min="${minBound}" max="${maxBound}" step="${VeloraStore.SLIDER_STEP_INR}" value="${curMin}" aria-label="Minimum budget" />
          <input type="range" class="dual-range-input budget-range-max" data-prefix="${prefix}"
                 min="${minBound}" max="${maxBound}" step="${VeloraStore.SLIDER_STEP_INR}" value="${curMax}" aria-label="Maximum budget" />
        </div>

        <div class="row g-2 mb-2">
          <div class="col-6">
            <div class="input-group input-group-sm">
              <span class="input-group-text">&#8377;</span>
              <input type="number" class="form-control budget-input-min" data-prefix="${prefix}"
                     min="${minBound}" max="${maxBound}" value="${curMin}" placeholder="Min" />
            </div>
          </div>
          <div class="col-6">
            <div class="input-group input-group-sm">
              <span class="input-group-text">&#8377;</span>
              <input type="number" class="form-control budget-input-max" data-prefix="${prefix}"
                     min="${minBound}" max="${maxBound}" value="${curMax}" placeholder="Max" />
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap gap-1 mt-2">
          
          <button type="button" class="btn btn-sm btn-preset sidebar-budget-preset ${filters.maxPriceInr >= catalogMaxInr - 10 ? "active" : ""}" data-budget-inr="max">
            Any
          </button>
        </div>
      </div>

      <!-- Categories -->
      <div class="mb-4">
        <label class="small fw-bold text-uppercase tracking-wider d-block mb-2">Category</label>
        <div class="filter-scroll-box">
          <button type="button" class="filter-option-btn category-filter-btn ${filters.category === "all" ? "active" : ""}" data-category="all">
            <span>All Categories</span>
            <span class="badge rounded-pill bg-surface-subtle text-body-secondary">${VeloraStore.state.allProducts.length}</span>
          </button>
          ${categories
            .map(
              (cat) => `
              <button type="button" class="filter-option-btn category-filter-btn ${filters.category === cat.slug ? "active" : ""}" data-category="${escapeHtml(cat.slug)}">
                <span class="text-truncate">${escapeHtml(cat.label)}</span>
                <span class="badge rounded-pill bg-surface-subtle text-body-secondary">${cat.count}</span>
              </button>`
            )
            .join("")}
        </div>
      </div>

      <!-- Brand Filter -->
      <div class="mb-4">
        <label class="small fw-bold text-uppercase tracking-wider d-block mb-2">Brand</label>
        <select class="form-select form-select-sm brand-filter-select" aria-label="Filter by brand">
          <option value="all" ${filters.brand === "all" ? "selected" : ""}>All Brands (${brands.length})</option>
          ${brands
            .map(
              (b) => `<option value="${escapeHtml(b.name)}" ${filters.brand === b.name ? "selected" : ""}>${escapeHtml(b.name)} (${b.count})</option>`
            )
            .join("")}
        </select>
      </div>

      <!-- Minimum Rating -->
      <div class="mb-4">
        <label class="small fw-bold text-uppercase tracking-wider d-block mb-2">Customer Rating</label>
        <div class="d-grid gap-1">
          ${[
            { val: 0, label: "All Ratings" },
            { val: 4, label: "4.0★ & above" },
            { val: 4.5, label: "4.5★ & above" }
          ]
            .map(
              (r) => `
              <button type="button" class="filter-option-btn rating-filter-btn ${filters.minRating === r.val ? "active" : ""}" data-rating="${r.val}">
                <span>${r.label}</span>
              </button>`
            )
            .join("")}
        </div>
      </div>

      <!-- Availability -->
      <div class="form-check form-switch">
        <input class="form-check-input in-stock-toggle" type="checkbox" role="switch" id="${prefix}StockToggle" ${filters.inStockOnly ? "checked" : ""} />
        <label class="form-check-label small fw-semibold" for="${prefix}StockToggle">In Stock Only</label>
      </div>
    `;
  }

  function updateRangeFill(prefix, minBound, maxBound, curMin, curMax) {
    const fill = document.getElementById(`${prefix}RangeFill`);
    if (!fill || maxBound <= minBound) return;
    const leftPct = ((curMin - minBound) / (maxBound - minBound)) * 100;
    const rightPct = ((curMax - minBound) / (maxBound - minBound)) * 100;
    fill.style.left = `${Math.max(0, leftPct)}%`;
    fill.style.width = `${Math.max(0, rightPct - leftPct)}%`;
  }

  function renderHeroSwiper(wrapperEl, products) {
    if (!wrapperEl || !Array.isArray(products) || products.length === 0) return;

    // Pick up to 10 top-rated products across diverse categories for the hero carousel
    const seenCategories = new Set();
    const diversePicks = [];
    const sorted = [...products].sort((a, b) => b.rating - a.rating);

    for (const p of sorted) {
      if (!seenCategories.has(p.categorySlug)) {
        seenCategories.add(p.categorySlug);
        diversePicks.push(p);
      }
      if (diversePicks.length >= 10) break;
    }

    if (diversePicks.length < 6) {
      for (const p of sorted) {
        if (!diversePicks.some((item) => item.id === p.id)) {
          diversePicks.push(p);
        }
        if (diversePicks.length >= 8) break;
      }
    }

    wrapperEl.innerHTML = diversePicks
      .map(
        (product) => {
          const inCart = VeloraStore.isInCart(product.id);
          const outOfStock = product.stock <= 0;

          return `
        <div class="swiper-slide">
          <div class="showcase-img-wrap text-center my-1 quick-view-trigger" data-id="${product.id}">
            <div class="hero-swiper-badge-row">
              ${
                product.discountPercentage >= 5
                  ? `<span class="badge rounded-pill bg-success text-white small fw-semibold">-${product.discountPercentage}% OFF</span>`
                  : `<span></span>`
              }
              <span class="badge rounded-pill bg-body text-body border border-subtle small fw-semibold">
                <i class="bi bi-star-fill text-warning me-1"></i>${product.rating.toFixed(1)}
              </span>
            </div>
            <img src="${escapeHtml(product.thumbnail)}" alt="${escapeHtml(product.title)}" class="img-fluid hero-featured-img" />
          </div>
          <div class="d-flex justify-content-between align-items-end mt-3 pt-3 border-top border-subtle gap-2">
            <div class="flex-grow-1 min-w-0 overflow-hidden">
              <div class="xsmall fw-semibold text-body-secondary text-uppercase tracking-wider text-truncate">${escapeHtml(product.brand)} &bull; ${escapeHtml(product.categoryLabel)}</div>
              <h5 class="fs-6 fw-bold mb-0 mt-1 text-truncate quick-view-trigger" style="cursor: pointer;" data-id="${product.id}">${escapeHtml(product.title)}</h5>
            </div>
            <div class="text-end flex-shrink-0">
              <div class="fs-5 fw-bold text-accent lh-1">${escapeHtml(VeloraStore.formatInr(product.priceInr))}</div>
              <div class="d-flex align-items-center justify-content-end gap-2 mt-1">
                <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold quick-view-trigger" data-id="${product.id}">
                  Quick View
                </button>
                <span class="opacity-25">|</span>
                <button type="button"
                        class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold ${inCart ? "text-success" : "text-accent"} add-to-cart-btn"
                        data-id="${product.id}"
                        ${inCart || outOfStock ? "disabled" : ""}>
                  ${outOfStock ? "Sold Out" : inCart ? "&#10003; Added to Cart" : "+ Add"}
                </button>
              </div>
            </div>
          </div>
        </div>`;
        }
      )
      .join("");
  }

  function syncHeroCartButtons() {
    const swiperEl = document.getElementById("heroProductSwiper");
    if (!swiperEl) return;

    swiperEl.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
      const product = VeloraStore.getProductById(btn.dataset.id);
      if (!product) return;

      const inCart = VeloraStore.isInCart(product.id);
      const outOfStock = product.stock <= 0;

      btn.disabled = inCart || outOfStock;
      btn.classList.toggle("text-success", inCart);
      btn.classList.toggle("text-accent", !inCart);
      btn.innerHTML = outOfStock ? "Sold Out" : inCart ? "&#10003; Added to Cart" : "+ Bag";
    });
  }

  

  function renderCategoryStrip(container) {
    const { categories, filters } = VeloraStore.state;
    const pills = [
      `<button type="button" class="cat-pill-btn category-filter-btn ${filters.category === "all" ? "active" : ""}" data-category="all">All Essentials</button>`,
      ...categories.slice(0, 14).map(
        (cat) => `
        <button type="button" class="cat-pill-btn category-filter-btn ${filters.category === cat.slug ? "active" : ""}" data-category="${escapeHtml(cat.slug)}">
          ${escapeHtml(cat.label)}
        </button>`
      )
    ];
    container.innerHTML = pills.join("");
  }

  function renderProducts(container) {
    const items = VeloraStore.getPaginatedProducts();
    const isList = VeloraStore.state.viewMode === "list";

    container.classList.toggle("list-view", isList);

    if (items.length === 0) {
      container.innerHTML = "";
      return;
    }

    const colClass = isList ? "col-12" : "col-12 col-sm-6 col-xl-4";

    container.innerHTML = items
      .map((product) => {
        const wishlisted = VeloraStore.isWishlisted(product.id);
        const inCart = VeloraStore.isInCart(product.id);
        const priceStr = VeloraStore.formatInr(product.priceInr);
        const originalStr = VeloraStore.formatInr(product.originalPriceInr);
        const outOfStock = product.stock <= 0;

        return `
        <div class="${colClass}">
          <article class="product-card" data-product-id="${product.id}">
            <div class="product-media quick-view-trigger" data-id="${product.id}">
              <div class="product-badges">
                ${product.discountPercentage >= 5 ? `<span class="badge rounded-pill bg-success text-white small fw-semibold">-${product.discountPercentage}%</span>` : ""}
                ${product.stock > 0 && product.stock <= 8 ? `<span class="badge rounded-pill bg-warning text-dark small fw-semibold">Only ${product.stock} left</span>` : ""}
              </div>
              <div class="product-actions-overlay">
                <button type="button" class="action-circle-btn wishlist-toggle-btn ${wishlisted ? "wishlisted" : ""}"
                        data-id="${product.id}" title="${wishlisted ? "Remove from wishlist" : "Add to wishlist"}" aria-label="Wishlist">
                  <i class="bi ${wishlisted ? "bi-heart-fill" : "bi-heart"}"></i>
                </button>
                <button type="button" class="action-circle-btn quick-view-trigger" data-id="${product.id}" title="Quick view" aria-label="Quick view">
                  <i class="bi bi-eye"></i>


                  
                </button>
              </div>
              <img src="${escapeHtml(product.thumbnail)}" alt="${escapeHtml(product.title)}" class="product-img" loading="lazy" />
            </div>

            <div class="product-body">
              <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                <span class="xsmall fw-semibold text-uppercase tracking-wider text-body-secondary text-truncate">${escapeHtml(product.brand)} &bull; ${escapeHtml(product.categoryLabel)}</span>
                <span class="xsmall fw-bold text-nowrap"><i class="bi bi-star-fill text-warning me-1"></i>${product.rating.toFixed(1)}</span>
              </div>

              <h3 class="product-title mb-2 quick-view-trigger" data-id="${product.id}">${escapeHtml(product.title)}</h3>
              <p class="product-desc-clamp mb-3">${escapeHtml(product.description)}</p>

              <div class="d-flex align-items-center justify-content-between gap-2 mt-auto pt-2 border-top border-subtle">
                <div>
                  <div class="fs-5 fw-bold text-accent lh-1">${escapeHtml(priceStr)}</div>
                  ${
                    product.discountPercentage >= 5
                      ? `<div class="xsmall text-decoration-line-through text-body-secondary mt-1">${escapeHtml(originalStr)}</div>`
                      : ""
                  }
                </div>
                <button type="button" class="btn btn-primary-velora btn-sm rounded-pill px-3 py-2 fw-semibold add-to-cart-btn"
                        data-id="${product.id}" ${outOfStock || inCart ? "disabled" : ""}>
                  ${outOfStock ? "Sold Out" : inCart ? "&#10003; Added to Cart" : "+ Add"}
                </button>
              </div>
            </div>
          </article>
        </div>`;
      })
      .join("");
  }

  function renderActiveFilterChips(container) {
    if (!container) return;
    const { filters, catalogMinInr, catalogMaxInr } = VeloraStore.state;
    const chips = [];

    if (filters.search.trim()) {
      chips.push({ key: "search", label: `Search: "${filters.search.trim()}"` });
    }
    if (filters.category !== "all") {
      chips.push({ key: "category", label: `Category: ${VeloraAPI.formatCategoryLabel(filters.category)}` });
    }
    if (filters.brand !== "all") {
      chips.push({ key: "brand", label: `Brand: ${filters.brand}` });
    }
    if (filters.minPriceInr > catalogMinInr || filters.maxPriceInr < catalogMaxInr) {
      chips.push({
        key: "budget",
        label: `Budget: ${VeloraStore.formatInr(filters.minPriceInr)} – ${VeloraStore.formatInr(filters.maxPriceInr)}`
      });
    }
    if (filters.minRating > 0) {
      chips.push({ key: "rating", label: `Rating: ${filters.minRating}★+` });
    }
    if (filters.inStockOnly) {
      chips.push({ key: "stock", label: "In Stock Only" });
    }

    if (chips.length === 0) {
      container.classList.add("d-none");
      container.classList.remove("d-flex");
      container.innerHTML = "";
      return;
    }

    container.classList.remove("d-none");
    container.classList.add("d-flex");
    container.innerHTML =
      `<span class="small fw-semibold text-body-secondary me-1">Active:</span>` +
      chips
        .map(
          (c) => `
          <span class="filter-chip">
            ${escapeHtml(c.label)}
            <button type="button" class="remove-chip-btn" data-chip-key="${c.key}" aria-label="Remove filter">
              <i class="bi bi-x-lg"></i>
            </button>
          </span>`
        )
        .join("") +
      `<button type="button" class="btn btn-link btn-sm text-decoration-none fw-semibold ms-auto reset-filters-trigger">Clear all</button>`;
  }

  function renderPagination(listEl, infoEl) {
    const total = VeloraStore.state.filteredProducts.length;
    const { currentPage, pageSize } = VeloraStore.state;
    const totalPages = Math.ceil(total / pageSize);

    if (total === 0) {
      infoEl.textContent = "Showing 0 products";
      listEl.innerHTML = "";
      return;
    }

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(total, currentPage * pageSize);
    infoEl.textContent = `Showing ${start}–${end} of ${total} products`;

    if (totalPages <= 1) {
      listEl.innerHTML = "";
      return;
    }

    let html = `
      <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
        <button class="page-link page-nav-btn" data-page="${currentPage - 1}" aria-label="Previous">&laquo;</button>
      </li>`;

    for (let p = 1; p <= totalPages; p += 1) {
      if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
        html += `
          <li class="page-item ${p === currentPage ? "active" : ""}">
            <button class="page-link page-nav-btn" data-page="${p}">${p}</button>
          </li>`;
      } else if (Math.abs(p - currentPage) === 2) {
        html += `<li class="page-item disabled"><span class="page-link border-0 bg-transparent">...</span></li>`;
      }
    }

    html += `
      <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
        <button class="page-link page-nav-btn" data-page="${currentPage + 1}" aria-label="Next">&raquo;</button>
      </li>`;

    listEl.innerHTML = html;
  }

  function buildPaymentCartItemMarkup(product, qty) {
    return `
      <div class="payment-cart-item">
        <img src="${escapeHtml(product.thumbnail)}" alt="${escapeHtml(product.title)}" class="payment-product-image" />
        <div class="payment-product-info">
          <h3>${escapeHtml(product.title)}</h3>
          <p>${escapeHtml(product.brand)} &bull; ${escapeHtml(VeloraStore.formatInr(product.priceInr))} each</p>
        </div>
        <div class="payment-quantity">
          <span class="payment-quantity-number">${qty}</span>
          <div class="payment-quantity-buttons">
            <button type="button" class="up cart-qty-btn" data-id="${product.id}" data-delta="1" aria-label="Increase quantity"></button>
            <button type="button" class="down cart-qty-btn" data-id="${product.id}" data-delta="-1" aria-label="Decrease quantity"></button>
          </div>
        </div>
        <div class="payment-product-price">${escapeHtml(VeloraStore.formatInr(product.priceInr * qty))}</div>
        <button type="button" class="payment-delete-btn cart-remove-btn" data-id="${product.id}" aria-label="Remove item" title="Remove">
          <i class="bi bi-trash3"></i>
        </button>
      </div>`;
  }

  function renderCartDrawer() {
    const metrics = VeloraStore.getCartMetrics();
    const listEl = document.getElementById("cartItemsList");
    const subtitleEl = document.getElementById("cartDrawerSubtitle");
    const desktopBadge = document.getElementById("desktopCartCount");
    const mobileBadge = document.getElementById("mobileCartCount");

    desktopBadge.textContent = metrics.totalItems;
    mobileBadge.textContent = metrics.totalItems;
    subtitleEl.textContent = `You have ${metrics.totalItems} ${metrics.totalItems === 1 ? "item" : "items"} in your cart`;

    // Shipping Progress
    const progressText = document.getElementById("shippingProgressText");
    const progressBar = document.getElementById("shippingProgressBar");
    progressBar.style.width = `${metrics.shippingProgressPct}%`;

    if (metrics.totalItems === 0) {
      progressText.innerHTML = `Free pan-India delivery on orders above <strong>${escapeHtml(VeloraStore.formatInr(metrics.freeShippingThresholdInr))}</strong>`;
    } else if (metrics.qualifiesFreeShipping) {
      progressText.innerHTML = `<i class="bi bi-check-circle-fill text-success me-1"></i> You unlocked <strong>FREE Pan-India Delivery!</strong>`;
    } else {
      progressText.innerHTML = `Add <strong>${escapeHtml(VeloraStore.formatInr(metrics.remainingForFreeShippingInr))}</strong> more for free pan-India delivery`;
    }

    if (metrics.items.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-bag-x fs-1 text-body-secondary opacity-50"></i>
          <h6 class="fw-bold mt-3">Your bag is empty</h6>
          <p class="small text-body-secondary">Set your budget in &#8377; and add products you love.</p>
        </div>`;
    } else {
      listEl.innerHTML = metrics.items
        .map(({ product, qty }) => buildPaymentCartItemMarkup(product, qty))
        .join("");
    }

    const totalFormatted = VeloraStore.formatInr(metrics.totalInr);
    document.getElementById("cartSubtotal").textContent = VeloraStore.formatInr(metrics.subtotalInr);
    document.getElementById("cartShippingCost").textContent = metrics.shippingInr === 0 ? "Free" : VeloraStore.formatInr(metrics.shippingInr);
    document.getElementById("cartTotal").textContent = totalFormatted;
    const btnTotalEl = document.getElementById("cartCheckoutBtnTotal");
    if (btnTotalEl) btnTotalEl.textContent = totalFormatted;

    const discountRow = document.getElementById("cartDiscountRow");
    if (metrics.discountInr > 0) {
      discountRow.classList.remove("d-none");
      document.getElementById("cartDiscountAmount").textContent = `-${VeloraStore.formatInr(metrics.discountInr)}`;
    } else {
      discountRow.classList.add("d-none");
    }

    document.getElementById("proceedCheckoutBtn").disabled = metrics.items.length === 0;
  }

  function renderCheckoutSummary() {
    const metrics = VeloraStore.getCartMetrics();
    const summaryContainer = document.getElementById("checkoutSummaryItems");
    if (!summaryContainer) return;

    const countEl = document.getElementById("chkItemCount");
    if (countEl) countEl.textContent = metrics.totalItems;

    if (metrics.items.length === 0) {
      summaryContainer.innerHTML = `<p class="small text-body-secondary mb-0">Your cart is currently empty.</p>`;
    } else {
      summaryContainer.innerHTML = metrics.items
        .map(({ product, qty }) => buildPaymentCartItemMarkup(product, qty))
        .join("");
    }

    const totalFormatted = VeloraStore.formatInr(metrics.totalInr);
    document.getElementById("chkSubtotal").textContent = VeloraStore.formatInr(metrics.subtotalInr);
    document.getElementById("chkShipping").textContent = metrics.shippingInr === 0 ? "Free" : VeloraStore.formatInr(metrics.shippingInr);
    document.getElementById("chkTotal").textContent = totalFormatted;
    const payBtnTotal = document.getElementById("chkPayBtnTotal");
    if (payBtnTotal) payBtnTotal.textContent = totalFormatted;

    const discRow = document.getElementById("chkDiscountRow");
    if (metrics.discountInr > 0) {
      discRow.classList.remove("d-none");
      document.getElementById("chkDiscount").textContent = `-${VeloraStore.formatInr(metrics.discountInr)}`;
    } else {
      discRow.classList.add("d-none");
    }
  }

  function renderWishlistDrawer() {
    const wishlistIds = VeloraStore.state.wishlist;
    const listEl = document.getElementById("wishlistItemsList");
    const desktopBadge = document.getElementById("desktopWishlistCount");
    const mobileBadge = document.getElementById("mobileWishlistCount");

    desktopBadge.textContent = wishlistIds.length;
    mobileBadge.textContent = wishlistIds.length;
    desktopBadge.classList.toggle("d-none", wishlistIds.length === 0);
    mobileBadge.classList.toggle("d-none", wishlistIds.length === 0);

    const products = wishlistIds.map((id) => VeloraStore.getProductById(id)).filter(Boolean);

    if (products.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-heart fs-1 text-body-secondary opacity-50"></i>
          <h6 class="fw-bold mt-3">No saved items yet</h6>
          <p class="small text-body-secondary">Tap the heart icon on any product to save it for later.</p>
        </div>`;
      return;
    }

    listEl.innerHTML = products
      .map(
        (p) => `
        <div class="d-flex gap-3 align-items-center p-2.5 rounded-4 border border-subtle mb-2">
          <img src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.title)}" class="cart-item-img" />
          <div class="flex-grow-1 min-w-0">
            <div class="fw-semibold small text-truncate">${escapeHtml(p.title)}</div>
            <div class="small fw-bold text-accent mb-2">${escapeHtml(VeloraStore.formatInr(p.priceInr))}</div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-primary-velora btn-sm rounded-pill px-3 move-to-cart-btn" data-id="${p.id}">
                Move to Bag
              </button>
              <button type="button" class="btn btn-outline-subtle btn-sm rounded-pill wishlist-toggle-btn" data-id="${p.id}">
                Remove
              </button>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const icon = type === "success" ? "bi-check-circle-fill text-success" : type === "warning" ? "bi-exclamation-triangle-fill text-warning" : "bi-info-circle-fill text-accent";
    const toastEl = document.createElement("div");
    toastEl.className = "toast align-items-center border-0 shadow-lg rounded-4 mb-2";
    toastEl.setAttribute("role", "alert");
    toastEl.innerHTML = `
      <div class="d-flex align-items-center p-2.5">
        <i class="bi ${icon} fs-5 ms-2 me-2"></i>
        <div class="toast-body fw-medium small py-1">${escapeHtml(message)}</div>
        <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>`;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 2600 });
    toast.show();
    toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
  }

  return {
    escapeHtml,
    renderStars,
    renderSkeletons,
    buildFilterPanelMarkup,
    updateRangeFill,
    renderHeroSwiper,
    syncHeroCartButtons,
    renderCategoryStrip,
    renderProducts,
    renderActiveFilterChips,
    renderPagination,
    renderCartDrawer,
    renderCheckoutSummary,
    renderWishlistDrawer,
    showToast
  };
})();
