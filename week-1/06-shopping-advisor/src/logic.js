import { products, currency } from "./data.js";

const normalise = (text) => String(text).trim().toLowerCase().replace(/\s+/g, " ");
// "accessory" and "accessories", "laptop" and "laptops" share one stem.
const stem = (text) => normalise(text).replace(/ies$/, "y").replace(/s$/, "");

const categories = [...new Set(products.map((p) => p.category))];

export function ramGB(product) {
  const match = /^\s*(\d+(?:\.\d+)?)/.exec(product.ram ?? "");
  return match ? Number(match[1]) : null;
}

const summary = (p) => ({
  id: p.id,
  name: p.name,
  price: p.price,
  ...(p.ram && { ram: p.ram }),
  stock: p.stock,
  inStock: p.stock > 0,
});

// Exact name first; otherwise every product whose name contains the text.
function findMatches(productName) {
  const key = normalise(productName);
  if (!key) return [];
  const exact = products.find((p) => normalise(p.name) === key);
  if (exact) return [exact];
  return products.filter((p) => normalise(p.name).includes(key));
}

// Returns { product } for one unambiguous match, otherwise { failure } with a ready-made result.
function resolve(productName) {
  const matches = findMatches(productName);
  if (matches.length === 1) return { product: matches[0] };
  if (matches.length === 0) {
    return {
      failure: {
        found: false,
        productName,
        message: "No product with this name in the catalogue.",
        availableProducts: products.map((p) => p.name),
      },
    };
  }
  return {
    failure: {
      found: false,
      ambiguous: true,
      productName,
      message: "More than one product matches this name; ask which one is meant.",
      matches: matches.map(summary),
    },
  };
}

export function searchProduct(productName) {
  const { product, failure } = resolve(productName);
  if (failure) return failure;
  return { found: true, product: { ...summary(product), category: product.category }, currency };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const canonical = categories.find((c) => stem(c) === stem(category));
  if (!canonical) {
    return {
      found: false,
      category,
      availableCategories: categories,
      message: "No such category in the catalogue.",
    };
  }
  const result = products
    .filter((p) => p.category === canonical)
    .filter((p) => maxPrice == null || p.price <= maxPrice)
    .filter((p) => minRamGB == null || (ramGB(p) ?? -1) >= minRamGB)
    .sort((a, b) => a.price - b.price)
    .map(summary);
  return { category: canonical, count: result.length, products: result, currency };
}

export function checkStock(productName) {
  const { product, failure } = resolve(productName);
  if (failure) return failure;
  return { found: true, name: product.name, stock: product.stock, inStock: product.stock > 0 };
}

export function calculateBundlePrice({ items, budget }) {
  const lines = [];
  const notFound = [];
  for (const { productName, quantity } of items) {
    const { product, failure } = resolve(productName);
    if (failure) {
      notFound.push({ productName, ambiguous: failure.ambiguous ?? false, matches: failure.matches?.map((m) => m.name) });
      continue;
    }
    lines.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: product.price * quantity,
      stock: product.stock,
      inStock: product.stock > 0,
      enoughStock: product.stock >= quantity,
    });
  }
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const result = { items: lines, total, currency, notFound };
  if (budget != null) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    if (total <= budget) result.remainingBudget = budget - total;
    else result.exceedsBy = total - budget;
  }
  return result;
}
