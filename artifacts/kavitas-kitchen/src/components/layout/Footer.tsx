import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="w-full border-t bg-muted/40">
      <div className="container py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4 md:col-span-2">
            <h3 className="font-serif text-xl font-bold text-primary">Kavita's Kitchen</h3>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              Authentic homemade Indian snacks and sweets, made with love and traditional recipes passed down through generations.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="text-muted-foreground hover:text-primary transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=snacks" className="text-muted-foreground hover:text-primary transition-colors">
                  Snacks
                </Link>
              </li>
              <li>
                <Link href="/products?category=sweets" className="text-muted-foreground hover:text-primary transition-colors">
                  Sweets
                </Link>
              </li>
              <li>
                <Link href="/products?category=pickles" className="text-muted-foreground hover:text-primary transition-colors">
                  Pickles
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Help</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Kavita's Kitchen. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="#" className="hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
