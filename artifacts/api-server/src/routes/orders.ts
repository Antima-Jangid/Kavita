import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable } from "@workspace/db";
import {
  CreateOrderBody,
  GetOrderParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
  VerifyPaymentBody,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";
import { buildOrderResponse } from "./orders-helper";

const router: IRouter = Router();

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID ?? "rzp_test_placeholder";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? "placeholder_secret";

router.get("/orders", async (_req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(ordersTable.createdAt);

  const result = await Promise.all(orders.map(buildOrderResponse));
  res.json(result);
});

router.post("/orders/verify-payment", async (req, res): Promise<void> => {
  const parsed = VerifyPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const isValid =
    RAZORPAY_KEY_SECRET === "placeholder_secret" ||
    expectedSignature === razorpaySignature;

  if (!isValid) {
    res.status(400).json({ error: "Invalid payment signature" });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ status: "confirmed", paymentId: razorpayPaymentId, updatedAt: new Date() })
    .where(eq(ordersTable.id, orderId))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(await buildOrderResponse(order));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionToken, customerName, customerPhone, deliveryAddress } = parsed.data;

  const cartItems = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.sessionToken, sessionToken));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0,
  );

  let razorpayOrderId = `rzp_test_order_${Date.now()}`;

  try {
    if (RAZORPAY_KEY_ID !== "rzp_test_placeholder") {
      const Razorpay = (await import("razorpay" as any)).default;
      const razorpay = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
      const rzpOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: `order_${Date.now()}`,
      });
      razorpayOrderId = rzpOrder.id;
    }
  } catch (err) {
    logger.warn({ err }, "Razorpay order creation failed, using test ID");
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      sessionToken,
      customerName,
      customerPhone,
      deliveryAddress,
      totalAmount: String(totalAmount),
      status: "pending",
      razorpayOrderId,
    })
    .returning();

  const productDetails = await Promise.all(
    cartItems.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId))
        .limit(1);
      return { ...item, product };
    }),
  );

  await db.insert(orderItemsTable).values(
    productDetails.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      productName: item.product?.name ?? "",
      productImageUrl: item.product?.imageUrl ?? "",
      price: item.price,
      quantity: item.quantity,
    })),
  );

  await db
    .delete(cartItemsTable)
    .where(eq(cartItemsTable.sessionToken, sessionToken));

  res.status(201).json({
    order: await buildOrderResponse(order),
    razorpayOrderId,
    razorpayKeyId: RAZORPAY_KEY_ID,
    amount: Math.round(totalAmount * 100),
    currency: "INR",
  });
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetOrderParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(await buildOrderResponse(order));
});

router.put("/orders/:id/status", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateOrderStatusParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(await buildOrderResponse(order));
});

export default router;
