import { tool } from "langchain";
import * as z from "zod";
import { searchProduct, filterProducts, checkStock, calculateBundlePrice } from "./logic.js";

const store = "Store data only (fictional prices in INR, not market prices).";

// Logs each real execution, then returns the logic result as JSON text.
const run = (name, fn) => async (args) => {
  console.log(`[tool] ${name} ${JSON.stringify(args)}`);
  return JSON.stringify(fn(args));
};

const searchProductTool = tool(run("search_product", ({ productName }) => searchProduct(productName)), {
  name: "search_product",
  description:
    `Exact lookup of ONE store product by name: returns its price, category, RAM and stock. ${store} ` +
    "Use for 'price of X' or 'details of X'. Partial names work when unambiguous; ambiguous or unknown names are reported.",
  schema: z.object({ productName: z.string().describe("Product name, e.g. MacBook Air") }),
});

const filterProductsTool = tool(run("filter_products", filterProducts), {
  name: "filter_products",
  description:
    `Lists the products of one category, cheapest first, optionally limited by budget and RAM. ${store} ` +
    "maxPrice is INCLUSIVE (a product priced exactly at maxPrice is included). minRamGB excludes products without a RAM value. " +
    "Out-of-stock products are included and flagged inStock: false, so check that flag before recommending anything. " +
    "Use for recommendations and 'what is available under X' questions, not for one named product.",
  schema: z.object({
    category: z.string().describe("Product category, e.g. laptop or accessories"),
    maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive"),
    minRamGB: z.number().positive().optional().describe("Minimum RAM in GB, e.g. 16"),
  }),
});

const checkStockTool = tool(run("check_stock", ({ productName }) => checkStock(productName)), {
  name: "check_stock",
  description:
    `Availability check for ONE named store product: returns stock units and inStock. ${store} ` +
    "Use for 'is X available / in stock' questions. It does not return prices or filter by category.",
  schema: z.object({ productName: z.string().describe("Product name, e.g. Dell Inspiron") }),
});

const bundlePriceTool = tool(run("calculate_bundle_price", calculateBundlePrice), {
  name: "calculate_bundle_price",
  description:
    `Combined price of several store products with quantities, with an optional budget check. ${store} ` +
    "Always use it for totals and bundle-within-budget questions instead of adding prices yourself. " +
    "The budget check is inclusive: a total equal to the budget is within budget. Reports stock per item and any names not found.",
  schema: z.object({
    items: z
      .array(z.object({ productName: z.string(), quantity: z.number().int().positive() }))
      .min(1)
      .describe("Selected products and quantities"),
    budget: z.number().nonnegative().optional().describe("Budget in INR, optional"),
  }),
});

export const customTools = [searchProductTool, filterProductsTool, checkStockTool, bundlePriceTool];
