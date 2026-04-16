import { Link } from "wouter";
import { ArrowRight, ShieldCheck, Truck, Leaf, ChefHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { StarRating } from "@/components/StarRating";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";

const CATEGORY_IMAGES = {
  snacks: "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800&q=80",
  sweets: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&q=80",
  pickles: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
};

const TESTIMONIALS = [
  { name: "Priya Sharma", city: "Delhi", rating: 5, text: "The besan laddoos are absolutely divine. The ghee quality is excellent and they melt in your mouth!" },
  { name: "Rahul Gupta", city: "Mumbai", rating: 5, text: "Ordered for Diwali and the whole family was delighted. Better than anything I've tasted at shops." },
  { name: "Anjali Mehta", city: "Pune", rating: 5, text: "The mango pickle is authentic and perfectly balanced. My whole family is hooked on it!" },
];

export function HomePage() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-red-950/20">
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNkOTcwMDYiIG9wYWNpdHk9IjAuNCI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptNi02di02aC02djZoNnptLTYgMTJ2NmgxMnYtNkgzNnoiLz48L2c+PC9nPjwvc3ZnPg==')] pointer-events-none" />
        <div className="container relative mx-auto px-4 py-16 md:py-24 lg:py-32">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                Authentic Homemade Flavors
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight text-foreground">
                Taste the love of{" "}
                <span className="text-primary">Kavita's Kitchen</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                Handcrafted Indian snacks, sweets, and pickles made with traditional recipes and the finest ingredients. Delivered fresh to your doorstep.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button size="lg" asChild>
                  <Link href="/products">
                    Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/products?featured=true">
                    Best Sellers
                  </Link>
                </Button>
              </div>
              <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>100% Homemade</span>
                </div>
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-primary" />
                  <span>No Preservatives</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  <span>Pan-India Delivery</span>
                </div>
              </div>
            </div>
            <div className="relative hidden md:block">
              <div className="relative rounded-2xl overflow-hidden aspect-square shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1567337710282-00832b415979?w=700&q=80"
                  alt="Kavita's Kitchen homemade Indian food"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card border rounded-xl p-4 shadow-lg">
                <p className="text-xs text-muted-foreground">Customer Rating</p>
                <div className="flex items-center gap-2 mt-1">
                  <StarRating rating={5} size="sm" />
                  <span className="text-sm font-bold">4.9/5</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">from 200+ orders</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-serif font-bold">Shop by Category</h2>
          <p className="text-muted-foreground mt-2">From crispy snacks to indulgent sweets, find your favorite</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categoriesLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))
            : (categories ?? []).map((cat) => (
                <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                  <div className="group relative rounded-xl overflow-hidden aspect-video cursor-pointer">
                    <img
                      src={CATEGORY_IMAGES[cat.slug as keyof typeof CATEGORY_IMAGES] ?? "https://images.unsplash.com/photo-1567337710282-00832b415979?w=600"}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <h3 className="text-xl font-serif font-bold">{cat.name}</h3>
                      <p className="text-sm text-white/80 mt-0.5">{cat.productCount} products</p>
                    </div>
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold">Best Sellers</h2>
              <p className="text-muted-foreground mt-1">Our most-loved homemade specialties</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products">View All</Link>
            </Button>
          </div>
          {featuredLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(featuredProducts ?? []).slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-serif font-bold">Why Kavita's Kitchen?</h2>
          <p className="text-muted-foreground mt-2">Made with love, delivered with care</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ChefHat, title: "Homemade", desc: "Every item made fresh at home with traditional methods" },
            { icon: Leaf, title: "No Preservatives", desc: "Pure ingredients, no artificial colors or flavors" },
            { icon: ShieldCheck, title: "Hygienic", desc: "Prepared in a clean, certified home kitchen" },
            { icon: Truck, title: "Pan-India Delivery", desc: "Ships across India with careful packaging" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center p-4 rounded-xl bg-card border hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-primary/5 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-serif font-bold">What Our Customers Say</h2>
            <p className="text-muted-foreground mt-2">Trusted by families across India</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-card rounded-xl border p-6 shadow-sm">
                <StarRating rating={t.rating} size="sm" />
                <p className="mt-3 text-sm leading-relaxed text-foreground">"{t.text}"</p>
                <div className="mt-4 pt-4 border-t">
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="rounded-2xl bg-primary p-8 md:p-12 text-center text-primary-foreground">
          <h2 className="text-2xl md:text-3xl font-serif font-bold mb-3">
            First Order? Get 10% Off!
          </h2>
          <p className="text-primary-foreground/80 mb-6">
            Use code KAVITA10 at checkout. Fresh homemade goodness delivered to your door.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/products">Shop Now</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
