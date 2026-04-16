import { Link } from "wouter";
import { ShoppingCart, Heart, Menu, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionToken } from "@/hooks/use-session";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const sessionToken = getSessionToken();
  const { data: cart } = useGetCart({ sessionToken }, {
    query: {
      queryKey: getGetCartQueryKey({ sessionToken }),
      enabled: !!sessionToken,
    }
  });

  const cartItemCount = cart?.itemCount || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6 md:gap-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/" className="text-lg font-medium hover:text-primary">
                  Home
                </Link>
                <Link href="/products" className="text-lg font-medium hover:text-primary">
                  All Products
                </Link>
                <Link href="/products?category=snacks" className="text-lg font-medium hover:text-primary">
                  Snacks
                </Link>
                <Link href="/products?category=sweets" className="text-lg font-medium hover:text-primary">
                  Sweets
                </Link>
                <Link href="/products?category=pickles" className="text-lg font-medium hover:text-primary">
                  Pickles
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-serif text-2xl font-bold text-primary">Kavita's Kitchen</span>
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link href="/" className="text-sm font-medium transition-colors hover:text-primary">
              Home
            </Link>
            <Link href="/products" className="text-sm font-medium transition-colors hover:text-primary">
              Shop
            </Link>
            <Link href="/products?category=snacks" className="text-sm font-medium transition-colors hover:text-primary">
              Snacks
            </Link>
            <Link href="/products?category=sweets" className="text-sm font-medium transition-colors hover:text-primary">
              Sweets
            </Link>
            <Link href="/products?category=pickles" className="text-sm font-medium transition-colors hover:text-primary">
              Pickles
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/wishlist">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <Heart className="h-5 w-5" />
              <span className="sr-only">Wishlist</span>
            </Button>
          </Link>
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary">
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
              <span className="sr-only">Cart</span>
            </Button>
          </Link>
          <Link href="/admin/login">
            <Button variant="ghost" size="icon" className="hidden md:flex text-muted-foreground hover:text-primary">
              <User className="h-5 w-5" />
              <span className="sr-only">Admin</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
