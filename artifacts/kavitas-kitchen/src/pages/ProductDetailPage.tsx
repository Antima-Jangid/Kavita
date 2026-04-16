import { useState } from "react";
import { useParams, Link } from "wouter";
import { ShoppingCart, Heart, ArrowLeft, Minus, Plus, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StarRating } from "@/components/StarRating";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  useGetProduct, useAddToCart, useAddToWishlist, useGetProductReviews, useCreateReview,
  getGetCartQueryKey, getGetWishlistQueryKey, getGetProductReviewsQueryKey
} from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id ?? "0", 10);
  const sessionToken = getSessionToken();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });

  const { data: reviews, isLoading: reviewsLoading } = useGetProductReviews(productId, {
    query: { enabled: !!productId, queryKey: getGetProductReviewsQueryKey(productId) }
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionToken }) });
        toast({ title: "Added to cart", description: `${product?.name} x${quantity} added.` });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey({ sessionToken }) });
        toast({ title: "Saved to wishlist" });
      }
    }
  });

  const createReview = useCreateReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(productId) });
        setReviewName(""); setReviewRating(0); setReviewComment("");
        toast({ title: "Review submitted!", description: "Thank you for your feedback." });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-2 gap-10">
            <Skeleton className="aspect-square rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground text-lg">Product not found.</p>
          <Button asChild className="mt-4"><Link href="/products">Back to Products</Link></Button>
        </main>
        <Footer />
      </div>
    );
  }

  const displayPrice = product.discountedPrice ?? product.price;
  const discount = product.discountedPrice
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : null;
  const allImages = product.imageUrls?.length ? product.imageUrls : [product.imageUrl];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <Button variant="ghost" asChild className="mb-4 gap-2 text-muted-foreground">
          <Link href="/products"><ArrowLeft className="h-4 w-4" /> Back to Products</Link>
        </Button>

        <div className="grid md:grid-cols-2 gap-10 mb-12">
          {/* Images */}
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden aspect-square border bg-muted/30">
              <img
                src={allImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === idx ? "border-primary" : "border-transparent"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div>
              <Badge variant="secondary" className="mb-2">{product.categoryName}</Badge>
              <h1 className="text-2xl md:text-3xl font-serif font-bold">{product.name}</h1>
              {product.reviewCount > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <StarRating rating={product.averageRating} size="md" />
                  <span className="text-sm text-muted-foreground">
                    {product.averageRating.toFixed(1)} ({product.reviewCount} reviews)
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-end gap-3">
              <div className="flex items-center gap-1">
                <IndianRupee className="h-5 w-5" />
                <span className="text-3xl font-bold">{displayPrice}</span>
              </div>
              {discount && (
                <>
                  <span className="text-lg text-muted-foreground line-through">₹{product.price}</span>
                  <Badge className="bg-accent text-accent-foreground">{discount}% OFF</Badge>
                </>
              )}
            </div>

            {product.weight && (
              <p className="text-sm text-muted-foreground">Weight: {product.weight}</p>
            )}

            <p className="text-sm leading-relaxed text-foreground/80">{product.description}</p>

            <Separator />

            {product.inStock ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center border rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => setQuantity(q => Math.min(product.stockQty, q + 1))}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    className="flex-1 gap-2"
                    size="lg"
                    onClick={() => addToCart.mutate({ data: { sessionToken, productId: product.id, quantity } })}
                    disabled={addToCart.isPending}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {addToCart.isPending ? "Adding..." : "Add to Cart"}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => addToWishlist.mutate({ data: { sessionToken, productId: product.id } })}
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Badge variant="secondary" className="text-sm px-4 py-2">Out of Stock</Badge>
            )}

            <div className="bg-muted/40 rounded-xl p-4 text-sm text-muted-foreground space-y-1">
              <p>Free delivery on orders above ₹500</p>
              <p>Fresh, preservative-free, made to order</p>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <Separator className="mb-10" />
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-xl font-serif font-bold mb-6">Customer Reviews</h2>
            {reviewsLoading ? (
              <div className="space-y-4">
                {[1,2].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-card border rounded-xl p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{review.reviewerName}</p>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-2 text-sm text-foreground/80 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
            )}
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold mb-6">Write a Review</h2>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!reviewName || !reviewRating) return;
                createReview.mutate({
                  productId,
                  data: { reviewerName: reviewName, rating: reviewRating, comment: reviewComment || null }
                });
              }}
            >
              <div>
                <Label htmlFor="reviewName">Your Name</Label>
                <Input id="reviewName" value={reviewName} onChange={e => setReviewName(e.target.value)} className="mt-1" required />
              </div>
              <div>
                <Label>Rating</Label>
                <div className="mt-1">
                  <StarRating rating={reviewRating} size="lg" interactive onRate={setReviewRating} />
                </div>
              </div>
              <div>
                <Label htmlFor="reviewComment">Comment (optional)</Label>
                <Textarea
                  id="reviewComment"
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  className="mt-1"
                  rows={3}
                  placeholder="Share your experience..."
                />
              </div>
              <Button
                type="submit"
                disabled={!reviewName || !reviewRating || createReview.isPending}
                className="w-full"
              >
                {createReview.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
