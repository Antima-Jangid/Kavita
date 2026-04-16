import { eq } from "drizzle-orm";
import { db, ordersTable, orderItemsTable } from "@workspace/db";

export async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, order.id));

  return {
    id: order.id,
    sessionToken: order.sessionToken,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    totalAmount: parseFloat(order.totalAmount),
    status: order.status,
    paymentId: order.paymentId ?? null,
    razorpayOrderId: order.razorpayOrderId ?? null,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productImageUrl: item.productImageUrl,
      price: parseFloat(item.price),
      quantity: item.quantity,
      subtotal: parseFloat(item.price) * item.quantity,
    })),
    createdAt: order.createdAt.toISOString(),
  };
}
