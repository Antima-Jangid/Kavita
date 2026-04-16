import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import {
  GetCartQueryParams,
  AddToCartBody,
  UpdateCartItemBody,
  UpdateCartItemParams,
  RemoveFromCartParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildCartResponse(sessionToken: string) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.sessionToken, sessionToken));

  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId))
        .limit(1);

      return {
        id: item.id,
        productId: item.productId,
        productName: product?.name ?? "",
        productImageUrl: product?.imageUrl ?? "",
        price: parseFloat(item.price),
        quantity: item.quantity,
        subtotal: parseFloat(item.price) * item.quantity,
      };
    }),
  );

  const totalAmount = itemsWithProducts.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = itemsWithProducts.reduce((sum, i) => sum + i.quantity, 0);

  return {
    sessionToken,
    items: itemsWithProducts,
    totalAmount,
    itemCount,
  };
}

router.get("/cart", async (req, res): Promise<void> => {
  const params = GetCartQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  res.json(await buildCartResponse(params.data.sessionToken));
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionToken, productId, quantity } = parsed.data;

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId))
    .limit(1);

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.sessionToken, sessionToken), eq(cartItemsTable.productId, productId)));

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity, updatedAt: new Date() })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    const price = product.discountedPrice ?? product.price;
    await db.insert(cartItemsTable).values({
      sessionToken,
      productId,
      quantity,
      price,
    });
  }

  res.json(await buildCartResponse(sessionToken));
});

router.put("/cart/:cartItemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.cartItemId) ? req.params.cartItemId[0] : req.params.cartItemId;
  const params = UpdateCartItemParams.safeParse({ cartItemId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.cartItemId));

  if (!existing) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  if (parsed.data.quantity <= 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.cartItemId));
  } else {
    await db
      .update(cartItemsTable)
      .set({ quantity: parsed.data.quantity, updatedAt: new Date() })
      .where(eq(cartItemsTable.id, params.data.cartItemId));
  }

  res.json(await buildCartResponse(existing.sessionToken));
});

router.delete("/cart/:cartItemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.cartItemId) ? req.params.cartItemId[0] : req.params.cartItemId;
  const params = RemoveFromCartParams.safeParse({ cartItemId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.cartItemId));

  if (!existing) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const sessionToken = existing.sessionToken;
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.cartItemId));

  res.json(await buildCartResponse(sessionToken));
});

export default router;
