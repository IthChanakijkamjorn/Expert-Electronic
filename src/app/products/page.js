import SiteHeader from "../_components/site-header";
import SiteShell from "../_components/site-shell";
import { playfair } from "../_components/brand-fonts";
import { client } from "../../lib/sanity";
import ProductsPageContent from "./_components/ProductsPageContent";

// Pages are rebuilt from Sanity at most every 5 minutes, so edits show up without a deploy.
export const revalidate = 300;

async function getAllProductsData() {
  return client.fetch(
    `*[_type == "product" && defined(slug.current)] | order(brand asc, name asc) {
      _id,
      name,
      "slug": slug.current,
      brand,
      mainCategory,
      subCategory,
      shortDescription
    }`
  );
}

// Logos uploaded in the back office are published as "brand" documents.
async function getBrandLogos() {
  const rows = await client.fetch(
    `*[_type == "brand" && defined(logo.asset)] { name, "logoUrl": logo.asset->url }`
  );
  return Object.fromEntries(rows.map((r) => [r.name, r.logoUrl]));
}

export default async function ProductsPage() {
  const [allProducts, logos] = await Promise.all([getAllProductsData(), getBrandLogos()]);
  const counts = {};
  allProducts.forEach((p) => {
    if (p.brand) counts[p.brand] = (counts[p.brand] || 0) + 1;
  });
  const brands = Object.keys(counts).sort();

  return (
    <SiteShell>
      <SiteHeader />
      <ProductsPageContent
        allProducts={allProducts}
        brands={brands}
        counts={counts}
        logos={logos}
        playfairClassName={playfair.className}
      />
    </SiteShell>
  );
}
