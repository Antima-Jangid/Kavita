import { Link } from "wouter";
import { Heart, ShoppingCart, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  useGetWishlist, useRemoveFromWishlist, useAddToCart,
  getGetWishlistQueryKey, getGetCartQueryKey
} from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function WishlistPage() {
  const sessionToken = getSessionToken();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: wishlist, isLoading } = useGetWishlist({ sessionToken }, {
    query: { enabled: !!sessionToken, queryKey: getGetWishlistQueryKey({ sessionToken }) }
  });

  const removeFromWishlist = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey({ sessionToken }) })
    }
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: (_, vars: any) => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
        // Remove from wishlist after adding to cart
        const productId = vars?.data?.productId;
        if (productId) {
          removeFromWishlist.mutate({ productId, params: { sessionToken } });
        }
        toast({ title: "Moved to cart" });
      }
    }
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-6">Wishlist</h1>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : !wishlist || wishlist.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Save your favorites to buy them later!</p>
            <Button asChild><Link href="/products">Browse Products</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {wishlist.map((item) => (
              <div key={item.id} className="bg-card border rounded-xl overflow-hidden shadow-sm flex flex-col">
                <Link href={`/products/${item.productId}`}>
                  <div className="relative aspect-square">
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        removeFromWishlist.mutate({ productId: item.productId, params: { sessionToken } });
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-accent hover:bg-white transition-colors"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                </Link>
                <div className="p-3 flex flex-col flex-1">
                  <Link href={`/products/${item.productId}`}>
                    <h3 className="font-semibold text-sm line-clamp-2 mb-1 hover:text-primary">{item.product.name}</h3>
                  </Link>
                  <div className="flex items-center gap-0.5 mb-3 mt-auto">
                    <IndianRupee className="h-3.5 w-3.5" />
                    <span className="font-bold text-sm">{item.product.discountedPrice ?? item.product.price}</span>
                    {item.product.discountedPrice && (
                      <span className="text-xs text-muted-foreground line-through ml-1">₹{item.product.price}</span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="w-full gap-1.5 text-xs"
                    disabled={!item.product.inStock}
                    onClick={() => addToCart.mutate({ data: { sessionToken, productId: item.productId, quantity: 1 } })}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {item.product.inStock ? "Move to Cart" : "Out of Stock"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
