import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, wishlistTable, productsTable, categoriesTable, reviewsTable } from "@workspace/db";
import {
  GetWishlistQueryParams,
  AddToWishlistBody,
  RemoveFromWishlistParams,
  RemoveFromWishlistQueryParams,
} from "@workspace/api-zod";
import { avg, count } from "drizzle-orm";

const router: IRouter = Router();

async function buildWishlistResponse(sessionToken: string) {
  const items = await db
    .select()
    .from(wishlistTable)
    .where(eq(wishlistTable.sessionToken, sessionToken));

  const result = await Promise.all(
    items.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId))
        .limit(1);

      if (!product) return null;

      const [category] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.id, product.categoryId))
        .limit(1);

      const [stats] = await db
        .select({ avg: avg(reviewsTable.rating), count: count(reviewsTable.id) })
        .from(reviewsTable)
        .where(eq(reviewsTable.productId, product.id));

      return {
        id: item.id,
        productId: item.productId,
        sessionToken: item.sessionToken,
        product: {
          ...product,
          price: parseFloat(product.price),
          discountedPrice: product.discountedPrice ? parseFloat(product.discountedPrice) : null,
          categoryName: category?.name ?? "",
          imageUrls: product.imageUrls ?? [],
          averageRating: stats?.avg ? parseFloat(String(stats.avg)) : 0,
          reviewCount: stats?.count ?? 0,
          createdAt: product.createdAt.toISOString(),
        },
      };
    }),
  );

  return result.filter(Boolean);
}

router.get("/wishlist", async (req, res): Promise<void> => {
  const params = GetWishlistQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  res.json(await buildWishlistResponse(params.data.sessionToken));
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionToken, productId } = parsed.data;

  const [existing] = await db
    .select()
    .from(wishlistTable)
    .where(and(eq(wishlistTable.sessionToken, sessionToken), eq(wishlistTable.productId, productId)));

  if (!existing) {
    await db.insert(wishlistTable).values({ sessionToken, productId });
  }

  res.json(await buildWishlistResponse(sessionToken));
});

router.delete("/wishlist/:productId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const params = RemoveFromWishlistParams.safeParse({ productId: parseInt(raw, 10) });
  const queryParams = RemoveFromWishlistQueryParams.safeParse(req.query);

  if (!params.success || !queryParams.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const sessionToken = queryParams.data.sessionToken;

  await db
    .delete(wishlistTable)
    .where(
      and(
        eq(wishlistTable.sessionToken, sessionToken),
        eq(wishlistTable.productId, params.data.productId),
      ),
    );

  res.json(await buildWishlistResponse(sessionToken));
});

export default router;
