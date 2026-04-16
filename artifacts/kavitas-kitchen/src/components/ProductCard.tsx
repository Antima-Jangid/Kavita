import { useState } from "react";
import { Link } from "wouter";
import { Heart, ShoppingCart, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/StarRating";
import { useAddToCart, useAddToWishlist, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number | null;
  categoryName: string;
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
  averageRating: number;
  reviewCount: number;
  weight?: string | null;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const sessionToken = getSessionToken();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isWishlisted, setIsWishlisted] = useState(false);

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
        toast({ title: "Added to cart", description: `${product.name} added to your cart.` });
      },
      onError: () => {
        toast({ title: "Error", description: "Could not add to cart.", variant: "destructive" });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        setIsWishlisted(true);
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey({ sessionToken }) });
        toast({ title: "Added to wishlist", description: `${product.name} saved to your wishlist.` });
      }
    }
  });

  const displayPrice = product.discountedPrice ?? product.price;
  const discount = product.discountedPrice
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : null;

  return (
    <div className="group relative bg-card rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <Link href={`/products/${product.id}`}>
        <div className="relative overflow-hidden aspect-square">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {product.featured && (
            <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs">
              Best Seller
            </Badge>
          )}
          {discount && (
            <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs">
              {discount}% OFF
            </Badge>
          )}
          {!product.inStock && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
              <span className="font-semibold text-foreground">Out of Stock</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <Link href={`/products/${product.id}`}>
            <h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:text-primary transition-colors">
              {product.name}
            </h3>
          </Link>
          <button
            onClick={() => {
              if (!isWishlisted) {
                addToWishlist.mutate({ data: { sessionToken, productId: product.id } });
              }
            }}
            className={cn(
              "shrink-0 text-muted-foreground hover:text-accent transition-colors",
              isWishlisted && "text-accent"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
          </button>
        </div>

        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{product.categoryName}</p>

        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <StarRating rating={product.averageRating} size="sm" />
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>
        )}

        {product.weight && (
          <p className="text-xs text-muted-foreground mb-2">{product.weight}</p>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5 text-foreground" />
              <span className="text-base font-bold text-foreground">{displayPrice}</span>
            </div>
            {discount && (
              <p className="text-xs text-muted-foreground line-through">
                ₹{product.price}
              </p>
            )}
          </div>
          <Button
            size="sm"
            disabled={!product.inStock || addToCart.isPending}
            onClick={() => addToCart.mutate({ data: { sessionToken, productId: product.id, quantity: 1 } })}
            className="shrink-0 text-xs gap-1.5"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
