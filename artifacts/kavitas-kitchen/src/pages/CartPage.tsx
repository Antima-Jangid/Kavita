import { Link } from "wouter";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  useGetCart, useUpdateCartItem, useRemoveFromCart, getGetCartQueryKey
} from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";

export function CartPage() {
  const sessionToken = getSessionToken();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({ sessionToken }, {
    query: { enabled: !!sessionToken, queryKey: getGetCartQueryKey({ sessionToken }) }
  });

  const updateItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) })
    }
  });

  const removeItem = useRemoveFromCart({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) })
    }
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-6">Your Cart</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some homemade treats to get started!</p>
            <Button asChild><Link href="/products">Browse Products</Link></Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-card border rounded-xl p-4">
                  <Link href={`/products/${item.productId}`}>
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="w-20 h-20 object-cover rounded-lg shrink-0"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.productId}`}>
                      <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary transition-colors">{item.productName}</h3>
                    </Link>
                    <div className="flex items-center gap-1 mt-1">
                      <IndianRupee className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{item.price} each</span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border rounded-lg">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateItem.mutate({ cartItemId: item.id, data: { quantity: item.quantity - 1 } })}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateItem.mutate({ cartItemId: item.id, data: { quantity: item.quantity + 1 } })}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm">₹{item.subtotal.toFixed(0)}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => removeItem.mutate({ cartItemId: item.id })}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:sticky lg:top-24 h-fit">
              <div className="bg-card border rounded-xl p-6 space-y-4">
                <h2 className="font-serif font-bold text-lg">Order Summary</h2>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                    <span>₹{cart.totalAmount.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className={cart.totalAmount >= 500 ? "text-green-600" : ""}>
                      {cart.totalAmount >= 500 ? "Free" : "₹50"}
                    </span>
                  </div>
                  {cart.totalAmount < 500 && (
                    <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg p-2">
                      Add ₹{(500 - cart.totalAmount).toFixed(0)} more for free delivery!
                    </p>
                  )}
                </div>
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{(cart.totalAmount + (cart.totalAmount >= 500 ? 0 : 50)).toFixed(0)}</span>
                </div>
                <Button className="w-full gap-2" size="lg" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
