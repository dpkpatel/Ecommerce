/**
 * app.js — Application Controller, Event Wiring, Modals & Checkout Flow
 */

(() => {
  const dom = {
    siteHeader: document.getElementById("siteHeader"),
    productsGrid: document.getElementById("productsGrid"),
    emptyState: document.getElementById("emptyState"),
    resultsCountBadge: document.getElementById("resultsCountBadge"),
    budgetSummaryText: document.getElementById("budgetSummaryText"),
    activeFiltersBar: document.getElementById("activeFiltersBar"),
    desktopFilterContainer: document.getElementById("desktopFilterContainer"),
    mobileFilterContainer: document.getElementById("mobileFilterContainer"),
    categoryQuickStrip: document.getElementById("categoryQuickStrip"),
    paginationList: document.getElementById("paginationList"),
    paginationInfo: document.getElementById("paginationInfo"),
    sortSelect: document.getElementById("sortSelect"),
    globalSearchInput: document.getElementById("globalSearchInput"),
    catalogSearchInput: document.getElementById("catalogSearchInput"),
    gridViewBtn: document.getElementById("gridViewBtn"),
    listViewBtn: document.getElementById("listViewBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),
    apiStatusPill: document.getElementById("apiStatusPill"),
    scrollTopBtn: document.getElementById("scrollTopBtn")
  };

  let activeModalProductId = null;
  let activeModalQty = 1;
  let heroSwiperInstance = null;
  let searchDebounceTimer = null;

  const productModal = new bootstrap.Modal(document.getElementById("productDetailModal"));
  const checkoutModal = new bootstrap.Modal(document.getElementById("checkoutModal"));

  async function init() {
    applyTheme(VeloraStore.state.theme);
    UIStartLoading();
    bindStaticEvents();

    const { products, source } = await VeloraAPI.fetchCatalog();
    VeloraStore.setProducts(products, source);

    updateApiBadge(source);
    updateHeroMetrics();
    renderAll();
  }

  function UIStartLoading() {
    VeloraUI.renderSkeletons(dom.productsGrid, 9);
  }

  function updateApiBadge(source) {
    if (source === "live") {
      dom.apiStatusPill.innerHTML = `<i class="bi bi-cloud-check-fill me-1"></i> Live JSON API`;
    } else {
      dom.apiStatusPill.innerHTML = `<i class="bi bi-hdd-fill me-1"></i> Offline Fallback`;
    }
  }

  function updateHeroMetrics() {
    const { allProducts } = VeloraStore.state;
    const swiperWrapper = document.getElementById("heroSwiperWrapper");
    VeloraUI.renderHeroSwiper(swiperWrapper, allProducts);
    initHeroSwiper();
  }

  function initHeroSwiper() {
    if (typeof Swiper === "undefined") return;
    if (heroSwiperInstance) {
      heroSwiperInstance.destroy(true, true);
    }

    heroSwiperInstance = new Swiper("#heroProductSwiper", {
      loop: true,
      speed: 1000,
      grabCursor: true,
      slidesPerView: 1,
      spaceBetween: 20,
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      },
      autoplay: {
        delay: 2600,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: {
        el: ".hero-swiper-pagination",
        clickable: true
      },
      navigation: {
        nextEl: ".hero-swiper-next",
        prevEl: ".hero-swiper-prev"
      }
    });
  }

  function renderFilterPanels() {
    dom.desktopFilterContainer.innerHTML = VeloraUI.buildFilterPanelMarkup("desktop");
    dom.mobileFilterContainer.innerHTML = VeloraUI.buildFilterPanelMarkup("mobile");

    const { filters, catalogMinInr, catalogMaxInr } = VeloraStore.state;
    const minBound = catalogMinInr;
    const maxBound = catalogMaxInr;
    const curMin = Math.max(minBound, Math.round(filters.minPriceInr));
    const curMax = Math.min(maxBound, Math.round(filters.maxPriceInr));

    VeloraUI.updateRangeFill("desktop", minBound, maxBound, curMin, curMax);
    VeloraUI.updateRangeFill("mobile", minBound, maxBound, curMin, curMax);
  }

  function renderCatalogResults() {
    const { filteredProducts, filters } = VeloraStore.state;

    VeloraUI.renderProducts(dom.productsGrid);
    VeloraUI.renderActiveFilterChips(dom.activeFiltersBar);
    VeloraUI.renderPagination(dom.paginationList, dom.paginationInfo);

    dom.emptyState.classList.toggle("d-none", filteredProducts.length > 0);
    document.getElementById("paginationContainer").classList.toggle("d-none", filteredProducts.length === 0);

    dom.resultsCountBadge.textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? "item" : "items"}`;

    const minFormatted = VeloraStore.formatInr(filters.minPriceInr);
    const maxFormatted = VeloraStore.formatInr(filters.maxPriceInr);
    dom.budgetSummaryText.innerHTML = `Showing products priced between <strong>${VeloraUI.escapeHtml(minFormatted)}</strong> and <strong>${VeloraUI.escapeHtml(maxFormatted)}</strong>`;

    dom.sortSelect.value = filters.sortBy;
  }

  function renderAll() {
    renderFilterPanels();
    VeloraUI.renderCategoryStrip(dom.categoryQuickStrip);
    renderCatalogResults();
    VeloraUI.syncHeroCartButtons();
    VeloraUI.renderCartDrawer();
    VeloraUI.renderWishlistDrawer();
  }

  function syncCartUi() {
    VeloraUI.renderProducts(dom.productsGrid);
    VeloraUI.syncHeroCartButtons();
    VeloraUI.renderCartDrawer();
    VeloraUI.renderCheckoutSummary();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    dom.themeIcon.className = theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars";
  }

  function applyBudgetInr(minInr, maxInr) {
    const { catalogMinInr, catalogMaxInr } = VeloraStore.state;
    const clampedMin = Math.max(catalogMinInr, Math.min(minInr, maxInr));
    const clampedMax = Math.min(catalogMaxInr, Math.max(minInr, maxInr));

    VeloraStore.updateFilter({
      minPriceInr: clampedMin,
      maxPriceInr: clampedMax
    });

    renderFilterPanels();
    renderCatalogResults();
  }

  function handleDualBudgetChange(prefix, isMinChanged, fromTextInput = false) {
    const container = prefix === "desktop" ? dom.desktopFilterContainer : dom.mobileFilterContainer;
    const minRange = container.querySelector(".budget-range-min");
    const maxRange = container.querySelector(".budget-range-max");
    const minInput = container.querySelector(".budget-input-min");
    const maxInput = container.querySelector(".budget-input-max");

    const minBound = Number(minRange.min);
    const maxBound = Number(maxRange.max);

    let valMin = Number(fromTextInput ? minInput.value : minRange.value);
    let valMax = Number(fromTextInput ? maxInput.value : maxRange.value);

    if (Number.isNaN(valMin)) valMin = minBound;
    if (Number.isNaN(valMax)) valMax = maxBound;

    valMin = Math.max(minBound, Math.min(valMin, maxBound));
    valMax = Math.max(minBound, Math.min(valMax, maxBound));

    if (valMin > valMax) {
      if (isMinChanged) valMin = valMax;
      else valMax = valMin;
    }

    minRange.value = valMin;
    maxRange.value = valMax;
    minInput.value = valMin;
    maxInput.value = valMax;

    VeloraStore.updateFilter({ minPriceInr: valMin, maxPriceInr: valMax });

    const labelEl = document.getElementById(`${prefix}BudgetLabel`);
    if (labelEl) {
      labelEl.textContent = `${VeloraStore.formatInr(valMin)} – ${VeloraStore.formatInr(valMax)}`;
    }
    VeloraUI.updateRangeFill(prefix, minBound, maxBound, valMin, valMax);
    renderCatalogResults();
  }

  function openQuickView(productId) {
    const product = VeloraStore.getProductById(productId);
    if (!product) return;

    activeModalProductId = product.id;
    activeModalQty = 1;

    document.getElementById("modalCategory").textContent = product.categoryLabel;
    document.getElementById("modalBrand").textContent = product.brand;
    document.getElementById("modalTitle").textContent = product.title;
    document.getElementById("modalStars").innerHTML = VeloraUI.renderStars(product.rating);
    document.getElementById("modalRating").textContent = product.rating.toFixed(1);
    document.getElementById("modalReviewCount").textContent = `(${product.reviews.length} reviews)`;

    const stockBadge = document.getElementById("modalStockBadge");
    stockBadge.textContent = product.stock > 0 ? `${product.availabilityStatus} (${product.stock})` : "Out of Stock";
    stockBadge.className = `badge rounded-pill ms-auto ${product.stock > 0 ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`;

    document.getElementById("modalPrice").textContent = VeloraStore.formatInr(product.priceInr);
    const origEl = document.getElementById("modalOriginalPrice");
    const discEl = document.getElementById("modalDiscountBadge");

    if (product.discountPercentage >= 5) {
      origEl.textContent = VeloraStore.formatInr(product.originalPriceInr);
      discEl.textContent = `Save ${product.discountPercentage}%`;
      origEl.classList.remove("d-none");
      discEl.classList.remove("d-none");
    } else {
      origEl.classList.add("d-none");
      discEl.classList.add("d-none");
    }

    document.getElementById("modalDescription").textContent = product.description;
    document.getElementById("modalShippingInfo").textContent = product.shippingInformation;
    document.getElementById("modalWarrantyInfo").textContent = product.warrantyInformation;
    document.getElementById("modalQtyValue").textContent = "1";

    const mainImg = document.getElementById("modalMainImg");
    mainImg.src = product.images[0] || product.thumbnail;

    const thumbs = document.getElementById("modalThumbnails");
    thumbs.innerHTML = product.images
      .slice(0, 5)
      .map(
        (src, idx) => `
        <button type="button" class="modal-thumb-btn ${idx === 0 ? "active" : ""}" data-img="${VeloraUI.escapeHtml(src)}">
          <img src="${VeloraUI.escapeHtml(src)}" alt="Preview ${idx + 1}" />
        </button>`
      )
      .join("");

    const wishBtn = document.getElementById("modalWishlistBtn");
    const isWished = VeloraStore.isWishlisted(product.id);
    wishBtn.innerHTML = `<i class="bi ${isWished ? "bi-heart-fill text-danger" : "bi-heart"}"></i>`;

    // Reviews
    const reviewsSection = document.getElementById("modalReviewsSection");
    const reviewsList = document.getElementById("modalReviewsList");
    if (product.reviews.length > 0) {
      reviewsSection.classList.remove("d-none");
      reviewsList.innerHTML = product.reviews
        .slice(0, 3)
        .map(
          (r) => `
          <div class="col-md-4">
            <div class="p-3 rounded-3 bg-surface-subtle h-100">
              <div class="text-warning xsmall mb-1">${VeloraUI.renderStars(r.rating || 5)}</div>
              <p class="xsmall mb-2">"${VeloraUI.escapeHtml(r.comment)}"</p>
              <div class="xsmall fw-semibold text-body-secondary">— ${VeloraUI.escapeHtml(r.reviewerName || "Verified Buyer")}</div>
            </div>
          </div>`
        )
        .join("");
    } else {
      reviewsSection.classList.add("d-none");
    }

    productModal.show();
  }

  function syncPaymentMethodUi(method) {
    const isCard = method === "MasterCard" || method === "VISA" || method === "RuPay";
    const isUpi = method === "UPI";

    const cardWrap = document.getElementById("paymentCardInputsWrap");
    const upiWrap = document.getElementById("paymentUpiInputWrap");
    const cardHolder = document.getElementById("cardHolderName");
    const cardNum = document.getElementById("cardNumber");
    const cardExp = document.getElementById("cardExpiry");
    const cardCvv = document.getElementById("cardCvv");

    if (cardWrap) cardWrap.classList.toggle("d-none", !isCard);
    if (upiWrap) upiWrap.classList.toggle("d-none", !isUpi);

    [cardHolder, cardNum, cardExp, cardCvv].forEach((input) => {
      if (input) input.required = isCard;
    });

    const radioMap = {
      MasterCard: "payMasterCard",
      VISA: "payVisa",
      RuPay: "payRuPay",
      UPI: "payUpi",
      COD: "payCod"
    };
    const radioEl = document.getElementById(radioMap[method] || "payMasterCard");
    if (radioEl) radioEl.checked = true;
  }

  function openCheckout() {
    const metrics = VeloraStore.getCartMetrics();
    if (metrics.items.length === 0) return;

    const cartCanvas = bootstrap.Offcanvas.getInstance(document.getElementById("cartDrawer"));
    if (cartCanvas) cartCanvas.hide();

    document.getElementById("checkoutFormView").classList.remove("d-none");
    document.getElementById("checkoutSuccessView").classList.add("d-none");
    document.getElementById("checkoutForm").reset();
    document.getElementById("checkoutForm").classList.remove("was-validated");

    document.querySelectorAll(".payment-card-type").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.payMethod === "MasterCard");
    });
    const codCheck = document.getElementById("codToggleCheck");
    if (codCheck) codCheck.checked = false;
    syncPaymentMethodUi("MasterCard");

    VeloraUI.renderCheckoutSummary();
    checkoutModal.show();
  }

  function bindStaticEvents() {
    // Scroll header & scroll-to-top
    window.addEventListener("scroll", () => {
      dom.siteHeader.classList.toggle("scrolled", window.scrollY > 20);
      dom.scrollTopBtn.classList.toggle("d-none", window.scrollY < 450);
    });

    dom.scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Theme toggle
    dom.themeToggleBtn.addEventListener("click", () => {
      const next = VeloraStore.state.theme === "dark" ? "light" : "dark";
      VeloraStore.setTheme(next);
      applyTheme(next);
    });

    // Synced Search Inputs (Debounced)
    function onSearchInput(value) {
      dom.globalSearchInput.value = value;
      dom.catalogSearchInput.value = value;
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        VeloraStore.updateFilter({ search: value });
        renderCatalogResults();
      }, 220);
    }

    dom.globalSearchInput.addEventListener("input", (e) => onSearchInput(e.target.value));
    dom.catalogSearchInput.addEventListener("input", (e) => onSearchInput(e.target.value));

    // Sort Selector
    dom.sortSelect.addEventListener("change", (e) => {
      VeloraStore.updateFilter({ sortBy: e.target.value });
      renderCatalogResults();
    });

    // Grid / List Toggle
    dom.gridViewBtn.addEventListener("click", () => {
      VeloraStore.state.viewMode = "grid";
      dom.gridViewBtn.classList.add("active");
      dom.listViewBtn.classList.remove("active");
      VeloraUI.renderProducts(dom.productsGrid);
    });

    dom.listViewBtn.addEventListener("click", () => {
      VeloraStore.state.viewMode = "list";
      dom.listViewBtn.classList.add("active");
      dom.gridViewBtn.classList.remove("active");
      VeloraUI.renderProducts(dom.productsGrid);
    });

    // Sync mobile filter drawer on open
    document.getElementById("mobileFiltersDrawer").addEventListener("show.bs.offcanvas", () => {
      renderFilterPanels();
    });

    // Empty Reset
    document.getElementById("emptyResetBtn").addEventListener("click", () => {
      VeloraStore.resetAllFilters();
      dom.globalSearchInput.value = "";
      dom.catalogSearchInput.value = "";
      renderAll();
    });

    // Delegated clicks across document (filters, products, cart, wishlist)
    document.addEventListener("click", (e) => {
      const target = e.target;

      // Category buttons (strip, sidebar, nav quick links)
      const catBtn = target.closest(".category-filter-btn, .quick-cat-link");
      if (catBtn && catBtn.dataset.category) {
        VeloraStore.updateFilter({ category: catBtn.dataset.category });
        renderFilterPanels();
        VeloraUI.renderCategoryStrip(dom.categoryQuickStrip);
        renderCatalogResults();
        return;
      }

      // Rating filter
      const ratingBtn = target.closest(".rating-filter-btn");
      if (ratingBtn) {
        VeloraStore.updateFilter({ minRating: Number(ratingBtn.dataset.rating) });
        renderFilterPanels();
        renderCatalogResults();
        return;
      }

      // Sidebar budget preset
      const sidePreset = target.closest(".sidebar-budget-preset");
      if (sidePreset) {
        const val = sidePreset.dataset.budgetInr;
        if (val === "max") {
          applyBudgetInr(VeloraStore.state.catalogMinInr, VeloraStore.state.catalogMaxInr);
        } else {
          applyBudgetInr(VeloraStore.state.catalogMinInr, Number(val));
        }
        return;
      }

      // Reset all filters
      if (target.closest(".reset-filters-trigger")) {
        VeloraStore.resetAllFilters();
        dom.globalSearchInput.value = "";
        dom.catalogSearchInput.value = "";
        renderAll();
        return;
      }

      // Remove individual active chip
      const chipBtn = target.closest(".remove-chip-btn");
      if (chipBtn) {
        const key = chipBtn.dataset.chipKey;
        if (key === "search") {
          dom.globalSearchInput.value = "";
          dom.catalogSearchInput.value = "";
          VeloraStore.updateFilter({ search: "" });
        } else if (key === "category") {
          VeloraStore.updateFilter({ category: "all" });
        } else if (key === "brand") {
          VeloraStore.updateFilter({ brand: "all" });
        } else if (key === "budget") {
          VeloraStore.updateFilter({
            minPriceInr: VeloraStore.state.catalogMinInr,
            maxPriceInr: VeloraStore.state.catalogMaxInr
          });
        } else if (key === "rating") {
          VeloraStore.updateFilter({ minRating: 0 });
        } else if (key === "stock") {
          VeloraStore.updateFilter({ inStockOnly: false });
        }
        renderAll();
        return;
      }

      // Pagination
      const pageBtn = target.closest(".page-nav-btn");
      if (pageBtn && !pageBtn.closest(".disabled")) {
        const nextPage = Number(pageBtn.dataset.page);
        if (nextPage >= 1) {
          VeloraStore.state.currentPage = nextPage;
          renderCatalogResults();
          document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      // Wishlist Toggle
      const wishBtn = target.closest(".wishlist-toggle-btn");
      if (wishBtn) {
        e.stopPropagation();
        const added = VeloraStore.toggleWishlist(wishBtn.dataset.id);
        VeloraUI.renderProducts(dom.productsGrid);
        VeloraUI.renderWishlistDrawer();
        VeloraUI.showToast(added ? "Saved to your wishlist" : "Removed from wishlist", added ? "success" : "info");
        return;
      }

      // Add to Cart
      const addCartBtn = target.closest(".add-to-cart-btn");
      if (addCartBtn) {
        e.stopPropagation();

        // Prevent duplicate clicks if product is already in cart
        if (addCartBtn.disabled || VeloraStore.isInCart(addCartBtn.dataset.id)) {
          return;
        }

        const ok = VeloraStore.addToCart(addCartBtn.dataset.id, 1);
        if (ok) {
          syncCartUi();
          VeloraUI.showToast("Added to shopping bag!", "success");
        }
        return;
      }

      // Quick View
      const quickBtn = target.closest(".quick-view-trigger");
      if (quickBtn) {
        openQuickView(quickBtn.dataset.id);
        return;
      }

      // Cart Qty +/-
      const cartQtyBtn = target.closest(".cart-qty-btn");
      if (cartQtyBtn) {
        VeloraStore.updateCartQty(cartQtyBtn.dataset.id, Number(cartQtyBtn.dataset.delta));
        syncCartUi();
        return;
      }

      // Cart Remove
      const cartRemoveBtn = target.closest(".cart-remove-btn");
      if (cartRemoveBtn) {
        VeloraStore.removeFromCart(cartRemoveBtn.dataset.id);
        syncCartUi();
        return;
      }

      // Move Wishlist -> Cart
      const moveCartBtn = target.closest(".move-to-cart-btn");
      if (moveCartBtn) {
        const id = moveCartBtn.dataset.id;
        VeloraStore.addToCart(id, 1);
        VeloraStore.toggleWishlist(id);
        syncCartUi();
        VeloraUI.renderWishlistDrawer();
        VeloraUI.showToast("Moved item to shopping bag", "success");
        return;
      }

      // Modal Thumbnail Switch
      const thumbBtn = target.closest(".modal-thumb-btn");
      if (thumbBtn) {
        document.getElementById("modalMainImg").src = thumbBtn.dataset.img;
        document.querySelectorAll(".modal-thumb-btn").forEach((b) => b.classList.remove("active"));
        thumbBtn.classList.add("active");
      }
    });

    // Delegated Input / Change for Dynamic Filter Sidebars (Desktop + Mobile)
    document.addEventListener("input", (e) => {
      if (e.target.classList.contains("budget-range-min")) {
        handleDualBudgetChange(e.target.dataset.prefix, true, false);
      } else if (e.target.classList.contains("budget-range-max")) {
        handleDualBudgetChange(e.target.dataset.prefix, false, false);
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.classList.contains("budget-input-min")) {
        handleDualBudgetChange(e.target.dataset.prefix, true, true);
      } else if (e.target.classList.contains("budget-input-max")) {
        handleDualBudgetChange(e.target.dataset.prefix, false, true);
      } else if (e.target.classList.contains("brand-filter-select")) {
        VeloraStore.updateFilter({ brand: e.target.value });
        renderFilterPanels();
        renderCatalogResults();
      } else if (e.target.classList.contains("in-stock-toggle")) {
        VeloraStore.updateFilter({ inStockOnly: e.target.checked });
        renderFilterPanels();
        renderCatalogResults();
      }
    });

    // Modal Controls
    document.getElementById("modalQtyMinus").addEventListener("click", () => {
      activeModalQty = Math.max(1, activeModalQty - 1);
      document.getElementById("modalQtyValue").textContent = activeModalQty;
    });

    document.getElementById("modalQtyPlus").addEventListener("click", () => {
      const prod = VeloraStore.getProductById(activeModalProductId);
      const maxStock = prod ? prod.stock : 10;
      activeModalQty = Math.min(maxStock, activeModalQty + 1);
      document.getElementById("modalQtyValue").textContent = activeModalQty;
    });

    document.getElementById("modalAddToCartBtn").addEventListener("click", () => {
      if (!activeModalProductId) return;
      VeloraStore.addToCart(activeModalProductId, activeModalQty);
      syncCartUi();
      productModal.hide();
      VeloraUI.showToast(`Added ${activeModalQty} item(s) to bag`, "success");
    });

    document.getElementById("modalWishlistBtn").addEventListener("click", () => {
      if (!activeModalProductId) return;
      const added = VeloraStore.toggleWishlist(activeModalProductId);
      document.getElementById("modalWishlistBtn").innerHTML = `<i class="bi ${added ? "bi-heart-fill text-danger" : "bi-heart"}"></i>`;
      VeloraUI.renderProducts(dom.productsGrid);
      VeloraUI.renderWishlistDrawer();
      VeloraUI.showToast(added ? "Saved to wishlist" : "Removed from wishlist", added ? "success" : "info");
    });

    // Promo Code Form
    document.getElementById("promoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("promoCodeInput");
      const res = VeloraStore.applyPromoCode(input.value);
      VeloraUI.renderCartDrawer();
      VeloraUI.showToast(res.message, res.valid ? "success" : "warning");
    });

    // Payment Folder Card Type Selection & Input Formatting
    document.querySelectorAll(".payment-card-type").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".payment-card-type").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const codCheck = document.getElementById("codToggleCheck");
        if (codCheck) codCheck.checked = false;
        syncPaymentMethodUi(btn.dataset.payMethod);
      });
    });

    const codToggle = document.getElementById("codToggleCheck");
    if (codToggle) {
      codToggle.addEventListener("change", (e) => {
        if (e.target.checked) {
          document.querySelectorAll(".payment-card-type").forEach((b) => b.classList.remove("active"));
          syncPaymentMethodUi("COD");
        } else {
          const defaultBtn = document.querySelector('.payment-card-type[data-pay-method="MasterCard"]');
          if (defaultBtn) defaultBtn.classList.add("active");
          syncPaymentMethodUi("MasterCard");
        }
      });
    }

    const cardNumInput = document.getElementById("cardNumber");
    if (cardNumInput) {
      cardNumInput.addEventListener("input", function () {
        const digits = this.value.replace(/\D/g, "").slice(0, 16);
        this.value = digits.replace(/(.{4})/g, "$1 ").trim();
      });
    }

    const cardExpInput = document.getElementById("cardExpiry");
    if (cardExpInput) {
      cardExpInput.addEventListener("input", function () {
        let val = this.value.replace(/\D/g, "").slice(0, 4);
        if (val.length >= 3) {
          val = val.slice(0, 2) + "/" + val.slice(2);
        }
        this.value = val;
      });
    }

    const cardCvvInput = document.getElementById("cardCvv");
    if (cardCvvInput) {
      cardCvvInput.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "").slice(0, 3);
      });
    }

    // Checkout Trigger & Submission
    document.getElementById("proceedCheckoutBtn").addEventListener("click", openCheckout);

    document.getElementById("checkoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      const metrics = VeloraStore.getCartMetrics();
      if (metrics.items.length === 0) {
        VeloraUI.showToast("Your cart is empty!", "warning");
        return;
      }

      form.classList.add("was-validated");
      if (!form.checkValidity()) return;

      const orderId = `VL-IN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const name = document.getElementById("chkName").value.trim();
      const phone = document.getElementById("chkPhone").value.trim();
      const city = document.getElementById("chkCity").value.trim();
      const stateName = document.getElementById("chkState").value;
      const pin = document.getElementById("chkZip").value.trim();
      const payMethod = form.querySelector('input[name="payMethod"]:checked')?.value || "MasterCard";

      document.getElementById("orderConfirmationMeta").textContent = `Order #${orderId} confirmed for ${name} (+91 ${phone}).`;
      document.getElementById("orderReceiptDetails").innerHTML = `
        <div class="d-flex justify-content-between small mb-1"><span class="text-body-secondary">Items</span><span class="fw-semibold">${metrics.totalItems}</span></div>
        <div class="d-flex justify-content-between small mb-1"><span class="text-body-secondary">Deliver to</span><span class="fw-semibold">${VeloraUI.escapeHtml(city)}, ${VeloraUI.escapeHtml(stateName)} - ${VeloraUI.escapeHtml(pin)}</span></div>
        <div class="d-flex justify-content-between small mb-1"><span class="text-body-secondary">Payment</span><span class="fw-semibold">${VeloraUI.escapeHtml(payMethod)}</span></div>
        <div class="d-flex justify-content-between fw-bold pt-2 border-top border-subtle mt-2">
          <span>Total Paid (Incl. GST)</span>
          <span class="text-accent">${VeloraUI.escapeHtml(VeloraStore.formatInr(metrics.totalInr))}</span>
        </div>`;

      VeloraStore.clearCart();
      document.getElementById("promoCodeInput").value = "";
      syncCartUi();

      document.getElementById("checkoutFormView").classList.add("d-none");
      document.getElementById("checkoutSuccessView").classList.remove("d-none");
    });

    // Newsletter
    document.getElementById("newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      VeloraUI.showToast("Subscribed! Use code INDIA15 at checkout.", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
