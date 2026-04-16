import { Router, type IRouter } from "express";
import { count, sum, eq, desc } from "drizzle-orm";
import { db, productsTable, ordersTable, categoriesTable, orderItemsTable } from "@workspace/db";
import { buildOrderResponse } from "./orders-helper";

const router: IRouter = Router();

router.get("/store/summary", async (_req, res): Promise<void> => {
  const [productCount] = await db.select({ total: count(productsTable.id) }).from(productsTable);
  const [orderCount] = await db.select({ total: count(ordersTable.id) }).from(ordersTable);
  const [categoryCount] = await db.select({ total: count(categoriesTable.id) }).from(categoriesTable);

  const [revenue] = await db
    .select({ total: sum(ordersTable.totalAmount) })
    .from(ordersTable)
    .where(eq(ordersTable.status, "delivered"));

  const [pending] = await db
    .select({ total: count(ordersTable.id) })
    .from(ordersTable)
    .where(eq(ordersTable.status, "pending"));

  const [delivered] = await db
    .select({ total: count(ordersTable.id) })
    .from(ordersTable)
    .where(eq(ordersTable.status, "delivered"));

  const totalOrders = orderCount.total ?? 0;
  const totalRevenue = parseFloat(String(revenue.total ?? 0));

  res.json({
    totalProducts: productCount.total ?? 0,
    totalOrders,
    totalRevenue,
    pendingOrders: pending.total ?? 0,
    deliveredOrders: delivered.total ?? 0,
    totalCategories: categoryCount.total ?? 0,
    averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
  });
});

router.get("/store/category-stats", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable);

  const result = await Promise.all(
    categories.map(async (cat) => {
      const [productCount] = await db
        .select({ total: count(productsTable.id) })
        .from(productsTable)
        .where(eq(productsTable.categoryId, cat.id));

      const revenue = await db
        .select({ total: sum(orderItemsTable.price) })
        .from(orderItemsTable)
        .innerJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
        .where(eq(productsTable.categoryId, cat.id));

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        productCount: productCount.total ?? 0,
        totalRevenue: parseFloat(String(revenue[0]?.total ?? 0)),
      };
    }),
  );

  res.json(result);
});

router.get("/store/recent-orders", async (_req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(10);

  const result = await Promise.all(orders.map(buildOrderResponse));
  res.json(result);
});

export default router;
