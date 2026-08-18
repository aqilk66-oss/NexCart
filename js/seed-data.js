// NexCart - Authentic Curated Product Seed Catalog
// High-definition web photos from Unsplash across 6 major categories

export const SEED_PRODUCTS = [
  // --- Electronics ---
  {
    id: "prod-elec-01",
    name: "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
    description: "Industry-leading noise cancellation with two processors and 8 microphones. Magnificent sound engineered to perfection with the integrated processor V1.",
    price: 399.99,
    discountPrice: 348.00,
    category: "Electronics",
    brand: "Sony",
    stockQuantity: 45,
    rating: 4.8,
    reviewCount: 128,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80"
    ],
    tags: ["Audio", "Bluetooth", "Premium", "Best Seller"]
  },
  {
    id: "prod-elec-02",
    name: "Apple Watch Ultra 2 GPS + Cellular 49mm",
    description: "Rugged and capable titanium case with precision dual-frequency GPS, up to 36 hours of battery life, and three specialized bands.",
    price: 799.00,
    discountPrice: 749.00,
    category: "Electronics",
    brand: "Apple",
    stockQuantity: 28,
    rating: 4.9,
    reviewCount: 94,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80"
    ],
    tags: ["Wearable", "Smartwatch", "Apple"]
  },
  {
    id: "prod-elec-03",
    name: "Fujifilm X-T5 Mirrorless Digital Camera Body",
    description: "40.2MP non-stacked X-Trans 5 HR BSI sensor, 7-stop in-body image stabilization, and 6.2K/30p 4:2:2 10-bit internal video recording.",
    price: 1699.99,
    discountPrice: 1599.00,
    category: "Electronics",
    brand: "Fujifilm",
    stockQuantity: 14,
    rating: 4.7,
    reviewCount: 42,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80"
    ],
    tags: ["Photography", "Camera", "4K"]
  },

  // --- Gaming ---
  {
    id: "prod-game-01",
    name: "PlayStation 5 Slim Console Dual Controller Bundle",
    description: "Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio.",
    price: 549.99,
    discountPrice: 499.00,
    category: "Gaming",
    brand: "Sony PlayStation",
    stockQuantity: 32,
    rating: 4.9,
    reviewCount: 310,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80",
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80"
    ],
    tags: ["Console", "Gaming", "4K HDR", "Best Seller"]
  },
  {
    id: "prod-game-02",
    name: "Logitech G Pro X Superlight 2 Wireless Gaming Mouse",
    description: "Sub-60g lightweight design, HERO 2 Sensor with 32,000 DPI, LIGHTFORCE hybrid optical-mechanical switches for esports dominance.",
    price: 159.99,
    discountPrice: 139.99,
    category: "Gaming",
    brand: "Logitech",
    stockQuantity: 50,
    rating: 4.8,
    reviewCount: 165,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80",
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80"
    ],
    tags: ["Esports", "Wireless", "RGB"]
  },

  // --- Fashion ---
  {
    id: "prod-fash-01",
    name: "Classic Minimalist Chronograph Leather Watch",
    description: "Japanese quartz movement with sapphire crystal glass, 316L surgical stainless steel casing, and full-grain Italian leather strap.",
    price: 220.00,
    discountPrice: 165.00,
    category: "Fashion",
    brand: "Nordic Atelier",
    stockQuantity: 60,
    rating: 4.7,
    reviewCount: 88,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80"
    ],
    tags: ["Accessories", "Minimalist", "Luxury"]
  },
  {
    id: "prod-fash-02",
    name: "Urban Explorer Weatherproof Backpack 24L",
    description: "Constructed with 840D ballistic recycled nylon, magnetic Fidlock buckles, padded 16-inch laptop sleeve, and ergonomic breathable back panel.",
    price: 180.00,
    discountPrice: 145.00,
    category: "Fashion",
    brand: "Nomatic Line",
    stockQuantity: 40,
    rating: 4.8,
    reviewCount: 76,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80"
    ],
    tags: ["Bag", "Travel", "Waterproof"]
  },

  // --- Home & Living ---
  {
    id: "prod-home-01",
    name: "Artisan Ceramic Pour-Over Coffee Station & Carafe",
    description: "Handcrafted matte stoneware dripper with double-walled borosilicate glass server. Brings specialty coffee brewing elegance to your countertop.",
    price: 85.00,
    discountPrice: 68.00,
    category: "Home & Living",
    brand: "Kinto Craft",
    stockQuantity: 55,
    rating: 4.9,
    reviewCount: 64,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80"
    ],
    tags: ["Coffee", "Kitchen", "Ceramic"]
  },
  {
    id: "prod-home-02",
    name: "Nordic Minimalist Dimmable Ambient Table Lamp",
    description: "Warm glow LED with touch capacitive stepless dimming, brushed brass base and frosted opal glass shade for bedroom and desk aesthetics.",
    price: 120.00,
    discountPrice: 95.00,
    category: "Home & Living",
    brand: "Hygge Lighting",
    stockQuantity: 35,
    rating: 4.6,
    reviewCount: 39,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&q=80"
    ],
    tags: ["Lighting", "Decor", "Nordic"]
  },

  // --- Sports ---
  {
    id: "prod-sport-01",
    name: "Nike Air Zoom Pegasus 41 Road Running Shoes",
    description: "Responsive cushioning in the Pegasus delivers an energized ride for everyday road running. Dual Air Zoom units and ReactX foam midsole.",
    price: 140.00,
    discountPrice: 119.99,
    category: "Sports",
    brand: "Nike",
    stockQuantity: 70,
    rating: 4.8,
    reviewCount: 220,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80"
    ],
    tags: ["Footwear", "Running", "Nike"]
  },

  // --- Beauty ---
  {
    id: "prod-beauty-01",
    name: "Botanical Restorative Facial Oil & Glow Serum Set",
    description: "Formulated with cold-pressed rosehip seed, squalane, and vitamin C to deeply nourish, revitalize skin barrier, and restore radiant elasticity.",
    price: 78.00,
    discountPrice: 62.00,
    category: "Beauty",
    brand: "Aura Botanics",
    stockQuantity: 80,
    rating: 4.9,
    reviewCount: 115,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1608248597359-bb4fb0b79ba4?w=800&q=80",
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&q=80"
    ],
    tags: ["Skincare", "Organic", "Serum"]
  }
];

export const CATEGORIES_METADATA = [
  {
    name: "Electronics",
    icon: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80",
    itemCount: "120+ Products",
    slug: "Electronics"
  },
  {
    name: "Fashion",
    icon: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=200&q=80",
    itemCount: "350+ Products",
    slug: "Fashion"
  },
  {
    name: "Home & Living",
    icon: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200&q=80",
    itemCount: "90+ Products",
    slug: "Home & Living"
  },
  {
    name: "Gaming",
    icon: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=200&q=80",
    itemCount: "80+ Products",
    slug: "Gaming"
  },
  {
    name: "Sports",
    icon: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80",
    itemCount: "110+ Products",
    slug: "Sports"
  },
  {
    name: "Beauty",
    icon: "https://images.unsplash.com/photo-1608248597359-bb4fb0b79ba4?w=200&q=80",
    itemCount: "75+ Products",
    slug: "Beauty"
  }
];
