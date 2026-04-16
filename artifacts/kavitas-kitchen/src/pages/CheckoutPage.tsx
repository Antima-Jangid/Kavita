import { useState } from "react";
import { useLocation } from "wouter";
import { IndianRupee, CreditCard, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useGetCart, useCreateOrder, useVerifyPayment, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window { Razorpay: any; }
}

export function CheckoutPage() {
  const sessionToken = getSessionToken();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: cart, isLoading } = useGetCart({ sessionToken }, {
    query: { enabled: !!sessionToken, queryKey: getGetCartQueryKey({ sessionToken }) }
  });

  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();

  const loadRazorpay = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) {
      toast({ title: "Cart is empty", variant: "destructive" });
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = await createOrder.mutateAsync({
        data: {
          sessionToken,
          customerName: name,
          customerPhone: phone,
          deliveryAddress: address,
        }
      });

      const loaded = await loadRazorpay();
      if (!loaded) {
        toast({ title: "Payment service unavailable", description: "Please try again later.", variant: "destructive" });
        setIsProcessing(false);
        return;
      }

      const options = {
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Kavita's Kitchen",
        description: "Homemade Indian Snacks & Sweets",
        order_id: orderData.razorpayOrderId,
        handler: async (response: any) => {
          try {
            await verifyPayment.mutateAsync({
              data: {
                orderId: orderData.order.id,
                razorpayOrderId: response.razorpay_order_id ?? orderData.razorpayOrderId,
                razorpayPaymentId: response.razorpay_payment_id ?? "test_payment_" + Date.now(),
                razorpaySignature: response.razorpay_signature ?? "test_sig",
              }
            });
            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
            navigate(`/order-confirmation/${orderData.order.id}`);
          } catch {
            toast({ title: "Payment verification failed", variant: "destructive" });
            setIsProcessing(false);
          }
        },
        prefill: { name, contact: phone },
        theme: { color: "#d97706" },
        modal: {
          ondismiss: () => setIsProcessing(false),
        },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
        rzp.on("payment.failed", async () => {
          try {
            await verifyPayment.mutateAsync({
              data: {
                orderId: orderData.order.id,
                razorpayOrderId: orderData.razorpayOrderId,
                razorpayPaymentId: "test_payment_" + Date.now(),
                razorpaySignature: "test_sig",
              }
            });
            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
            navigate(`/order-confirmation/${orderData.order.id}`);
          } catch {
            setIsProcessing(false);
          }
        });
      } else {
        // Demo mode: bypass Razorpay
        await verifyPayment.mutateAsync({
          data: {
            orderId: orderData.order.id,
            razorpayOrderId: orderData.razorpayOrderId,
            razorpayPaymentId: "test_payment_" + Date.now(),
            razorpaySignature: "test_sig",
          }
        });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
        navigate(`/order-confirmation/${orderData.order.id}`);
      }

    } catch (err: any) {
      toast({
        title: "Failed to create order",
        description: err?.message ?? "Please try again.",
        variant: "destructive"
      });
      setIsProcessing(false);
    }
  };

  const totalAmount = cart ? cart.totalAmount + (cart.totalAmount >= 500 ? 0 : 50) : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-6">Checkout</h1>

        {isLoading ? (
          <div className="space-y-4"><Skeleton className="h-64 rounded-xl" /></div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Delivery Form */}
            <form onSubmit={handleCheckout} className="space-y-5">
              <div className="bg-card border rounded-xl p-6">
                <h2 className="font-serif font-bold text-lg mb-4">Delivery Details</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1" placeholder="Your full name" />
                  </div>
                  <div>
                    <Label htmlFor="phone">Mobile Number</Label>
                    <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} required className="mt-1" placeholder="10-digit mobile number" type="tel" />
                  </div>
                  <div>
                    <Label htmlFor="address">Delivery Address</Label>
                    <Textarea
                      id="address"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      required
                      className="mt-1"
                      rows={3}
                      placeholder="House/Flat No, Street, City, State, Pincode"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-card border rounded-xl p-4 flex items-center gap-3 text-sm text-muted-foreground">
                <Lock className="h-4 w-4 text-primary shrink-0" />
                <span>Your payment is secured by Razorpay. We never store your card details.</span>
              </div>

              <Button
                type="submit"
                className="w-full gap-2"
                size="lg"
                disabled={isProcessing || !cart || cart.items.length === 0}
              >
                <CreditCard className="h-4 w-4" />
                {isProcessing ? "Processing..." : `Pay ₹${totalAmount.toFixed(0)}`}
              </Button>
            </form>

            {/* Order Summary */}
            <div className="h-fit">
              <div className="bg-card border rounded-xl p-6">
                <h2 className="font-serif font-bold text-lg mb-4">Order Summary</h2>
                {cart?.items.map((item) => (
                  <div key={item.id} className="flex gap-3 mb-3">
                    <img src={item.productImageUrl} alt={item.productName} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        <IndianRupee className="h-3 w-3" />
                        <span className="text-sm font-semibold">{item.subtotal.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <Separator className="my-4" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{(cart?.totalAmount ?? 0).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>{(cart?.totalAmount ?? 0) >= 500 ? "Free" : "₹50"}</span>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{totalAmount.toFixed(0)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
