import { notFound } from "next/navigation";
import SiteHeader from "../../../../../../_components/site-header";
import SiteShell from "../../../../../../_components/site-shell";
import { client } from "../../../../../../../lib/sanity";
import BrandProductPageContent from "./BrandProductPageContent";
import { MAIN_CATEGORY, SUB_CATEGORY, safeDecode } from "@/lib/productPaths";

// Pages are rebuilt from Sanity at most every 5 minutes, so edits show up without a deploy.
export const revalidate = 300;

export async function generateStaticParams() {
  const products = await client.fetch(
    `*[_type == "product" && defined(slug.current) && defined(brand)] {
      brand, "mainCategory": ${MAIN_CATEGORY}, "subCategory": ${SUB_CATEGORY}, "slug": slug.current
    }`
  );
  return products
    .filter((p) => p.brand && p.slug)
    .map((p) => ({
      brand: encodeURIComponent(p.brand),
      mainCategory: p.mainCategory,
      subCategory: p.subCategory,
      slug: p.slug,
    }));
}

async function getProduct(slug) {
  return client.fetch(
    `*[_type == "product" && slug.current == $slug][0] {
      _id, name, "slug": slug.current, mainCategory, subCategory, brand,
      shortDescription, description, atAGlance, featured,
      "imageUrl": image.asset->url,
      "datasheetUrl": datasheet.asset->url,
      specifications
    }`,
    { slug }
  );
}

export default async function ProductPage({ params }) {
  const { brand: rawBrand, mainCategory: rawMain, subCategory: rawSub, slug } = await params;
  const brand = safeDecode(rawBrand);
  const mainCategory = safeDecode(rawMain);
  const subCategory = safeDecode(rawSub);
  const product = await getProduct(safeDecode(slug));
  if (!product) notFound();

  return (
    <SiteShell>
      <SiteHeader />
      <BrandProductPageContent brand={brand} mainCategory={mainCategory} subCategory={subCategory} product={product} />
    </SiteShell>
  );
}
