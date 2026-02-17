
import { Product, WooCommerceConfig } from './types';

/**
 * Fallback products used when the external API is unreachable (e.g. CORS issues)
 * These are curated to match the Healinic brand and user health goals.
 */
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "f1",
    name: "Premium Stevia Powder (Premium Quality)",
    price: "450",
    description: "Natural sugar substitute for diabetes management. Zero calories.",
    short_description: "ডায়াবেটিস রোগীদের জন্য সেরা চিনির বিকল্প।",
    permalink: "https://healinic.online/product-category/healthy-food/",
    images: [{ src: "https://images.unsplash.com/photo-1584263343327-4479f826c7d5?auto=format&fit=crop&q=80&w=400" }],
    categories: [{ name: "Nutrition" }]
  },
  {
    id: "f2",
    name: "Organic Chia Seeds (Superfood)",
    price: "350",
    description: "Rich in Omega-3 and fiber. Great for heart health and weight loss.",
    short_description: "ওজন কমাতে ও হার্ট সুস্থ রাখতে সাহায্য করে।",
    permalink: "https://healinic.online/product-category/healthy-food/",
    images: [{ src: "https://images.unsplash.com/photo-1510629954389-c1e0da47d414?auto=format&fit=crop&q=80&w=400" }],
    categories: [{ name: "Organic" }]
  },
  {
    id: "b1",
    name: "Diabetes Care Bundle (Full Month)",
    price: "2499",
    description: "Complete nutrition package for diabetes management.",
    short_description: "ডায়াবেটিস নিয়ন্ত্রণের পূর্ণাঙ্গ প্যাক।",
    permalink: "https://healinic.online/product-category/healthy-food/",
    images: [{ src: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&q=80&w=400" }],
    categories: [{ name: "Bundles" }],
    isBundle: true
  },
  {
    id: "b2",
    name: "Heart Health Pro Pack",
    price: "3999",
    description: "Premium seeds and omega-3 rich food bundle.",
    short_description: "উচ্চ রক্তচাপ ও হার্টের সুরক্ষায়।",
    permalink: "https://healinic.online/product-category/healthy-food/",
    images: [{ src: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&q=80&w=400" }],
    categories: [{ name: "Bundles" }],
    isBundle: true
  }
];

export const fetchWooCommerceProducts = async (config?: WooCommerceConfig): Promise<Product[]> => {
  if (!config || !config.url) {
    return FALLBACK_PRODUCTS;
  }

  const { url, consumerKey, consumerSecret } = config;
  const baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;

  try {
    // Attempt fetch with a timeout to prevent long hangs
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    let apiUrl = `${baseUrl}/wp-json/wc/v3/products?per_page=20&status=publish`;
    if (consumerKey && consumerSecret) {
      apiUrl += `&consumer_key=${consumerKey}&consumer_secret=${consumerSecret}`;
    }

    const response = await fetch(apiUrl, { 
      mode: 'cors',
      signal: controller.signal 
    });
    
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const fetchedProducts = data.map((item: any) => ({
        id: item.id.toString(),
        name: item.name,
        price: item.price || item.regular_price || "0",
        description: item.description?.replace(/<[^>]*>?/gm, '') || "",
        short_description: item.short_description?.replace(/<[^>]*>?/gm, '') || "",
        permalink: item.permalink,
        images: item.images?.length > 0 ? item.images : [{ src: 'https://via.placeholder.com/400' }],
        categories: item.categories || []
      }));
      
      // Merge with bundles for a richer store experience
      return [...fetchedProducts, ...FALLBACK_PRODUCTS.filter(p => p.isBundle)];
    }
    
    return FALLBACK_PRODUCTS;
  } catch (error) {
    console.warn('WooCommerce Fetch failed (CORS or Network). Using high-quality fallback products.');
    return FALLBACK_PRODUCTS;
  }
};

export const getAddToCartLink = (baseUrl: string, productId: string) => {
  const cleanUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  try {
    const urlObj = new URL(cleanUrl);
    return `${urlObj.origin}/?add-to-cart=${productId}`;
  } catch {
    return `${cleanUrl}/?add-to-cart=${productId}`;
  }
};
