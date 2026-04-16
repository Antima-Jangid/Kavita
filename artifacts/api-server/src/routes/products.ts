import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, sql, avg, count } from "drizzle-orm";
import { db, productsTable, categoriesTable, reviewsTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildProductResponse(product: typeof productsTable.$inferSelect) {
  const category = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, product.categoryId))
    .limit(1);

  const reviewStats = await db
    .select({
      avg: avg(reviewsTable.rating),
      count: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, product.id));

  return {
    ...product,
    price: parseFloat(product.price),
    discountedPrice: product.discountedPrice ? parseFloat(product.discountedPrice) : null,
    categoryName: category[0]?.name ?? "",
    imageUrls: product.imageUrls ?? [],
    averageRating: reviewStats[0]?.avg ? parseFloat(String(reviewStats[0].avg)) : 0,
    reviewCount: reviewStats[0]?.count ?? 0,
    createdAt: product.createdAt.toISOString(),
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const params = ListProductsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { category, search, minPrice, maxPrice, featured, inStock } = params.data;

  let query = db
    .select()
    .from(productsTable)
    .where(
      and(
        category
          ? sql`${productsTable.categoryId} IN (SELECT id FROM categories WHERE slug = ${category} OR name ILIKE ${"%" + category + "%"})`
          : undefined,
        search ? ilike(productsTable.name, `%${search}%`) : undefined,
        minPrice != null ? gte(productsTable.price, String(minPrice)) : undefined,
        maxPrice != null ? lte(productsTable.price, String(maxPrice)) : undefined,
        featured != null ? eq(productsTable.featured, featured) : undefined,
        inStock != null ? eq(productsTable.inStock, inStock) : undefined,
      ),
    )
    .$dynamic();

  const products = await query;
  const result = await Promise.all(products.map(buildProductResponse));
  res.json(result);
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true))
    .limit(8);
  const result = await Promise.all(products.map(buildProductResponse));
  res.json(result);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(await buildProductResponse(product));
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrls, ...rest } = parsed.data;
  const [product] = await db
    .insert(productsTable)
    .values({
      ...rest,
      price: String(rest.price),
      discountedPrice: rest.discountedPrice != null ? String(rest.discountedPrice) : null,
      imageUrls: imageUrls ?? [],
    })
    .returning();

  res.status(201).json(await buildProductResponse(product));
});

router.put("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrls, ...rest } = parsed.data;
  const [product] = await db
    .update(productsTable)
    .set({
      ...rest,
      price: String(rest.price),
      discountedPrice: rest.discountedPrice != null ? String(rest.discountedPrice) : null,
      imageUrls: imageUrls ?? [],
      updatedAt: new Date(),
    })
    .where(eq(productsTable.id, params.data.id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(await buildProductResponse(product));
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(productsTable).where(eq(productsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
