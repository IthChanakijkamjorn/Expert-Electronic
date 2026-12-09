// Products without a main/sub category (e.g. added in the back office without one) are listed under "other".
export const OTHER = "other";

// GROQ expressions that match the URL segments below.
export const MAIN_CATEGORY = `coalesce(mainCategory, "${OTHER}")`;
export const SUB_CATEGORY = `coalesce(subCategory, "${OTHER}")`;

const seg = (value) => encodeURIComponent(value || OTHER);

export function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export const brandHref = (brand) => `/products/brand/${seg(brand)}`;

export const mainCategoryHref = (brand, mainCategory) =>
  `${brandHref(brand)}/${seg(mainCategory)}`;

export const subCategoryHref = (brand, mainCategory, subCategory) =>
  `${mainCategoryHref(brand, mainCategory)}/${seg(subCategory)}`;

export const productHref = (product) =>
  `${subCategoryHref(product.brand, product.mainCategory, product.subCategory)}/${seg(product.slug)}`;
