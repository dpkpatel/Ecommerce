/**
 * api.js — Free JSON API Integration (DummyJSON) with Resilient Offline Fallback
 * Fetches live product catalog and normalizes pricing/category metadata.
 */

const VeloraAPI = (() => {
  const PRODUCTS_URL = "https://dummyjson.com/products?limit=120";
  const REQUEST_TIMEOUT_MS = 8500;
  const USD_TO_INR_RATE = 84;

  // Curated fallback dataset in case a demo runs offline or API rate-limits
  const FALLBACK_PRODUCTS = [
    {
      id: 101,
      title: "Rolex Submariner Heritage Watch",
      description: "Precision automatic dive timepiece with sapphire crystal and brushed stainless steel bracelet.",
      category: "mens-watches",
      price: 1899.99,
      discountPercentage: 10,
      rating: 4.9,
      stock: 14,
      brand: "Rolex",
      warrantyInformation: "5 year international warranty",
      shippingInformation: "Ships overnight insured",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/mens-watches/Rolex%20Submariner%20Watch/1.png",
      images: ["https://cdn.dummyjson.com/products/images/mens-watches/Rolex%20Submariner%20Watch/1.png"],
      reviews: [
        { rating: 5, comment: "Impeccable build quality and timeless wrist presence.", reviewerName: "Kabir M.", date: "2026-08-12" },
        { rating: 5, comment: "Arrived sealed with authenticity documentation.", reviewerName: "Ananya R.", date: "2026-09-02" }
      ]
    },
    {
      id: 102,
      title: "Studio Pro Wireless Headphones",
      description: "Adaptive active noise cancellation with 40-hour battery life and spatial audio tuning.",
      category: "mobile-accessories",
      price: 149.0,
      discountPercentage: 15,
      rating: 4.75,
      stock: 38,
      brand: "SoundCore",
      warrantyInformation: "2 year warranty",
      shippingInformation: "Ships in 1-2 business days",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/mobile-accessories/Apple%20AirPods%20Max%20Silver/1.png",
      images: ["https://cdn.dummyjson.com/products/images/mobile-accessories/Apple%20AirPods%20Max%20Silver/1.png"],
      reviews: [
        { rating: 5, comment: "Crisp vocals and super comfortable ear cushions.", reviewerName: "Rohan S.", date: "2026-10-01" }
      ]
    },
    {
      id: 103,
      title: "Minimalist Ceramic Pour-Over Set",
      description: "Hand-glazed stoneware coffee dripper and carafe engineered for clean thermal extraction.",
      category: "kitchen-accessories",
      price: 34.5,
      discountPercentage: 8,
      rating: 4.6,
      stock: 52,
      brand: "ArtisanHome",
      warrantyInformation: "1 year warranty",
      shippingInformation: "Ships in 2 business days",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/kitchen-accessories/Boxed%20Blender/1.png",
      images: ["https://cdn.dummyjson.com/products/images/kitchen-accessories/Boxed%20Blender/1.png"],
      reviews: []
    },
    {
      id: 104,
      title: "iPhone 15 Pro Titanium Edition",
      description: "Aerospace-grade titanium smartphone with A17 Pro chip and pro-level telephoto camera system.",
      category: "smartphones",
      price: 999.0,
      discountPercentage: 5,
      rating: 4.88,
      stock: 19,
      brand: "Apple",
      warrantyInformation: "1 year AppleCare standard",
      shippingInformation: "Express 24h shipping",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/smartphones/iPhone%2013%20Pro/1.png",
      images: ["https://cdn.dummyjson.com/products/images/smartphones/iPhone%2013%20Pro/1.png"],
      reviews: []
    },
    {
      id: 105,
      title: "Nordic Oak Lounge Chair",
      description: "Sculpted solid oak frame paired with breathable boucle upholstery for modern living spaces.",
      category: "furniture",
      price: 320.0,
      discountPercentage: 12,
      rating: 4.7,
      stock: 9,
      brand: "NordicCraft",
      warrantyInformation: "3 year structural warranty",
      shippingInformation: "Ships in 3-5 business days",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/furniture/Annibale%20Colombo%20Sofa/1.png",
      images: ["https://cdn.dummyjson.com/products/images/furniture/Annibale%20Colombo%20Sofa/1.png"],
      reviews: []
    },
    {
      id: 106,
      title: "Velvet Oud Eau de Parfum",
      description: "Warm amber, smoked oud, and bergamot signature fragrance crafted for evening wear.",
      category: "fragrances",
      price: 68.0,
      discountPercentage: 18,
      rating: 4.82,
      stock: 44,
      brand: "Maison Noir",
      warrantyInformation: "Authentic seal guaranteed",
      shippingInformation: "Ships in 1 business day",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/fragrances/Dior%20J'adore/1.png",
      images: ["https://cdn.dummyjson.com/products/images/fragrances/Dior%20J'adore/1.png"],
      reviews: []
    },
    {
      id: 107,
      title: "HydraGlow Vitamin C Serum",
      description: "Dermatologist-tested brightening serum with 15% stabilized Vitamin C and hyaluronic acid.",
      category: "beauty",
      price: 22.0,
      discountPercentage: 10,
      rating: 4.55,
      stock: 95,
      brand: "PureBotanics",
      warrantyInformation: "30 day satisfaction return",
      shippingInformation: "Ships in 1-2 business days",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/1.png",
      images: ["https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/1.png"],
      reviews: []
    },
    {
      id: 108,
      title: "Ultrabook Carbon 14 Laptop",
      description: "Featherweight 14-inch OLED ultrabook with 16GB RAM, 1TB NVMe SSD, and all-day battery.",
      category: "laptops",
      price: 1149.0,
      discountPercentage: 9,
      rating: 4.85,
      stock: 11,
      brand: "ZenTech",
      warrantyInformation: "2 year on-site warranty",
      shippingInformation: "Free express delivery",
      availabilityStatus: "In Stock",
      thumbnail: "https://cdn.dummyjson.com/products/images/laptops/Apple%20MacBook%20Pro%2014%20Inch%20Space%20Grey/1.png",
      images: ["https://cdn.dummyjson.com/products/images/laptops/Apple%20MacBook%20Pro%2014%20Inch%20Space%20Grey/1.png"],
      reviews: []
    }
  ];

  /**
   * Formats slug like "mens-watches" -> "Mens Watches"
   */
  function formatCategoryLabel(slug) {
    if (!slug) return "General";
    return String(slug)
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  /**
   * Normalizes product payload with clean Indian Rupee (INR) pricing
   */
  function normalizeProduct(raw) {
    const rawUsd = Number(raw.price) || 0;
    const priceInr = Math.max(1, Math.round(rawUsd * USD_TO_INR_RATE));
    const discount = Math.max(0, Math.min(85, Number(raw.discountPercentage) || 0));
    const originalPriceInr = discount > 0 ? Math.round(priceInr / (1 - discount / 100)) : priceInr;
    const categorySlug = String(raw.category || "general").toLowerCase();

    return {
      id: raw.id,
      title: raw.title || "Untitled Product",
      description: raw.description || "",
      categorySlug,
      categoryLabel: formatCategoryLabel(categorySlug),
      brand: raw.brand || "Velora India",
      priceInr,
      originalPriceInr,
      discountPercentage: Math.round(discount),
      rating: Number(raw.rating) || 4.5,
      stock: typeof raw.stock === "number" ? raw.stock : 20,
      availabilityStatus: raw.availabilityStatus || (raw.stock > 0 ? "In Stock" : "Out of Stock"),
      shippingInformation: raw.shippingInformation || "Pan-India delivery in 2-4 days",
      warrantyInformation: raw.warrantyInformation || "1 year India warranty",
      thumbnail: raw.thumbnail || (raw.images && raw.images[0]) || "",
      images: Array.isArray(raw.images) && raw.images.length ? raw.images : [raw.thumbnail].filter(Boolean),
      reviews: Array.isArray(raw.reviews) ? raw.reviews : []
    };
  }

  /**
   * Fetches products from DummyJSON API with abort timeout & fallback
   * @returns {Promise<{ products: Array, source: 'live' | 'fallback' }>}
   */
  async function fetchCatalog() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(PRODUCTS_URL, { signal: controller.signal });
      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data || !Array.isArray(data.products) || data.products.length === 0) {
        throw new Error("Empty product list");
      }

      const normalized = data.products.map(normalizeProduct);
      return { products: normalized, source: "live" };
    } catch (err) {
      clearTimeout(timer);
      console.warn("Live API unavailable, using built-in catalog fallback:", err.message);
      return {
        products: FALLBACK_PRODUCTS.map(normalizeProduct),
        source: "fallback"
      };
    }
  }

  return {
    fetchCatalog,
    formatCategoryLabel
  };
})();
