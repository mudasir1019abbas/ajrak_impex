import { getCmsProducts } from "@/lib/cms";

// Keeps existing static categories/products untouched and appends database products.
export async function getPublicProductGroups() {
  const dbProducts = await getCmsProducts();
  const { default: staticCategories } = await import("@/data/products");
  const groups = staticCategories.map((category) => ({ ...category, products: [...category.products] }));

  for (const product of dbProducts) {
    const categorySlug = product.categorySlug || "uncategorised";
    let group = groups.find((item) => item.slug === categorySlug);
    if (!group) {
      group = {
        slug: categorySlug,
        title: categorySlug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
        description: product.summary || "Products from Ajrak Impex International.",
        overview: product.summary || product.description || "Sourcing and shipment support from Ajrak Impex International.",
        corridor: "Sourcing from verified suppliers with shipment planning to your destination.",
        buyerFit: ["Importers", "Distributors", "Retailers", "Industrial buyers"],
        image: product.thumbnail || "/images/og/default-og.jpg",
        alt: product.name,
        products: [],
        isDb: true,
      };
      groups.push(group);
    }
    if (group.products.some((item) => item.slug === product.slug)) continue;
    group.products.push({
      slug: product.slug,
      title: product.name,
      image: product.thumbnail || "/images/og/default-og.jpg",
      alt: product.name,
      description: product.summary || product.description || "",
      detail: product.description || product.summary || "",
      isDb: true,
    });
  }
  return { groups, find: (categorySlug, productSlug) => {
    const category = groups.find((item) => item.slug === categorySlug);
    if (!category) return null;
    const item = category.products.find((product) => product.slug === productSlug);
    return item ? { category, product: item } : null;
  } };
}
