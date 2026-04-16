import { Router, type IRouter } from "express";
import { count, eq } from "drizzle-orm";
import { db, categoriesTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable);

  const result = await Promise.all(
    categories.map(async (cat) => {
      const [{ total }] = await db
        .select({ total: count(productsTable.id) })
        .from(productsTable)
        .where(eq(productsTable.categoryId, cat.id));

      return {
        ...cat,
        productCount: total ?? 0,
      };
    }),
  );

  res.json(result);
});

export default router;
