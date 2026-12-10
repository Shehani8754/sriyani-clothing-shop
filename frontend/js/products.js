/* =========================================================================
   Sriyani Clothing Shop — Product catalogue
   Loads live product data from the Spring Boot REST API (/api/products).
   ========================================================================= */

let PRODUCTS = [];

const CATEGORY_LABELS = { men: 'Men', women: 'Women', children: 'Children' };

function mapApiProduct(p) {
  return {
    id: p.productCode || String(p.productId),
    productId: p.productId,
    name: p.name,
    category: p.categoryName,
    price: p.price,
    salePrice: p.salePrice,
    badge: p.badge,
    collection: p.collection || 'featured',
    image: p.imageUrl,
    alt: p.imageAlt,
    description: p.description,
    sizes: p.variants.map(v => v.size),
    variants: p.variants
  };
}

async function loadProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('Failed to load products from the server.');
  PRODUCTS = (await res.json()).map(mapApiProduct);
  return PRODUCTS;
}

/** Format a number as Sri Lankan Rupees, e.g. 3500 -> "Rs. 3,500" */
function formatLKR(amount) {
  return 'Rs. ' + Number(amount).toLocaleString('en-LK', { maximumFractionDigits: 0 });
}

function getProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}

function getVariant(id, size) {
  const product = getProduct(id);
  return product ? product.variants.find(v => v.size === size) : null;
}

/** Effective selling price (sale price when on sale) */
function sellingPrice(p) {
  return p.salePrice ?? p.price;
}
