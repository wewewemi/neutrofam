/* NEUTROFAM — Core domain types */

export interface Category {
  id: string;
  name: string;
  englishName: string;
  description: string;
  image: string | null;
  icon: string; // lucide icon name
  featured?: boolean; // show on home page grid
  solutionGroup?: string;
}

export interface Brand {
  id: string;
  name: string;
  country: string;
  description: string;
}

export interface PackagingOption {
  id: string;
  label: string;
  price: number; // Toman
  oldPrice?: number;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface ProductDocument {
  name: string;
  type: "SDS" | "TDS" | "COA";
  size: string;
  url: string;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "pre_order";

export interface Product {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  formula?: string;
  casNumber?: string;
  categoryId: string;
  brandId: string;
  origin: string;
  appearance: string;
  purity?: string;
  description: string;
  shortDescription: string;
  applications: string[];
  specs: SpecRow[];
  packages: PackagingOption[];
  minOrderQty: number;
  stockStatus: StockStatus;
  stockQty: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: "bestseller" | "new" | "offer";
  isBestseller?: boolean;
  isFeatured?: boolean;
  /** ISO date — optional on demo fixtures, used by the "newest" sort */
  createdAt?: string;
  documents: ProductDocument[];
  tags: string[];
}

export interface CartLine {
  productId: string;
  packageId: string;
  qty: number;
  /** "kg" lines sell by weight with decimal quantities (formulation builder) */
  unit?: "pkg" | "kg";
  /** present only on lines that belong to a custom formulation batch */
  formulation?: FormulationRef;
}

/** Lightweight reference carried inside cart / order lines so the
    formulation ↔ material relationship survives checkout. */
export interface FormulationRef {
  slug: string;
  name: string;
  /** total formulation amount requested by the customer, in kg */
  requestedQty: number;
}

export interface Address {
  id: string;
  title: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  companyName?: string;
  customerType: "retail" | "wholesale";
  createdAt: string;
}

/** Buyer contact information collected at checkout. Saved (keyed by phone)
    after the first successful order and reused automatically for later
    checkouts, so the customer is only asked for it once. The delivery
    address is NOT part of it — addresses are managed separately and only
    selected (never re-typed) at checkout. */
export interface BuyerInfo {
  name: string;
  phone: string;
  email?: string;
  companyName?: string;
  /** ISO date of the last successful order that used this info */
  updatedAt: string;
}

export interface OrderItemPayload {
  productId: string;
  productName: string;
  englishName: string;
  packageId: string;
  packageLabel: string;
  qty: number;
  unitPrice: number;
  image: string;
  /** "kg" lines are priced per kilogram (formulation builder) */
  unit?: "pkg" | "kg";
  formulation?: FormulationRef;
}

/* ------------------------------------------------------------------ */
/* Custom Formulation Builder                                          */
/* ------------------------------------------------------------------ */

export interface FormulationIngredientView {
  productId: string;
  productName: string;
  englishName: string;
  image: string;
  slug: string;
  /** base-recipe amount in kg */
  qtyKg: number;
  /** percent of the total batch (2 decimals, Σ = 100) */
  percent: number;
  /** best-value price per kg (Toman), derived from existing packages */
  kgPrice: number | null;
  /** available stock in kg from the existing inventory data */
  availableKg: number | null;
  stockStatus: StockStatus;
}

export interface FormulationView {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  /** base recipe total in kg */
  baseTotalKg: number;
  /** estimated cost of one base batch (Toman) */
  baseBatchPrice: number | null;
  ingredients: FormulationIngredientView[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  cost: number;
  eta: string;
}

export interface PaymentMethod {
  id: "online";
  name: string;
  description: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  category: string;
  tags: string[];
  author: string;
  dateISO: string;
  readMinutes: number;
  sections: ArticleSection[];
  relatedProductSlugs?: string[];
}

export interface FaqItem {
  id: string;
  category: "general" | "ordering" | "shipping" | "technical" | "payment";
  question: string;
  answer: string;
}

export interface Solution {
  id: string;
  title: string;
  description: string;
  image: string;
  categories: string[];
  icon: string;
}

export interface FormulationInput {
  name: string;
  description?: string;
  isActive?: boolean;
  ingredients: FormulationIngredient[];
}

export interface FormulationIngredient {
  productId: string;
  qtyKg: number;
}
