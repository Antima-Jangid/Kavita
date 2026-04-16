import { useParams, Link } from "wouter";
import { CheckCircle, Package, ArrowRight, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";

const STATUS_STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

const STATUS_LABELS: Record<string, string> = {
  pending: "Order Placed",
  confirmed: "Confirmed",
  processing: "Preparing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = parseInt(id ?? "0", 10);

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId) }
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="max-w-2xl mx-auto space-y-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : order ? (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Success Banner */}
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-serif font-bold">Order Placed!</h1>
              <p className="text-muted-foreground mt-2">
                Thank you, <span className="font-semibold text-foreground">{order.customerName}</span>! Your order has been received.
              </p>
              <Badge className="mt-3">Order #{order.id}</Badge>
            </div>

            {/* Status */}
            <div className="bg-card border rounded-xl p-6">
              <h2 className="font-semibold mb-4">Order Status</h2>
              <div className="flex items-center justify-between relative">
                <div className="absolute left-0 right-0 top-3 h-0.5 bg-muted" />
                {STATUS_STEPS.map((step, idx) => {
                  const currentIdx = STATUS_STEPS.indexOf(order.status);
                  const isActive = idx <= currentIdx;
                  return (
                    <div key={step} className="relative flex flex-col items-center gap-2 z-10">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                        {idx + 1}
                      </div>
                      <span className={`text-[10px] text-center leading-tight max-w-[48px] ${isActive ? "text-primary font-medium" : "text-muted-foreground"}`}>
                        {STATUS_LABELS[step]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-card border rounded-xl p-6">
              <h2 className="font-semibold mb-4">Order Details</h2>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center">
                    <img src={item.productImageUrl} alt={item.productName} className="w-14 h-14 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-0.5 font-semibold">
                      <IndianRupee className="h-3 w-3" />
                      <span className="text-sm">{item.subtotal.toFixed(0)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-bold">
                <span>Total Paid</span>
                <div className="flex items-center gap-0.5">
                  <IndianRupee className="h-4 w-4" />
                  <span>{order.totalAmount.toFixed(0)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-card border rounded-xl p-6">
              <h2 className="font-semibold mb-3 flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Delivery Address
              </h2>
              <p className="text-sm text-muted-foreground">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{order.deliveryAddress}</p>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1 gap-2" asChild>
                <Link href="/products">
                  Shop More <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/">Home</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Order not found.</p>
            <Button asChild className="mt-4"><Link href="/">Go Home</Link></Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
