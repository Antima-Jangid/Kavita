import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ShoppingBag, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/hooks/use-admin-auth";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAdminAuth();

  const isActive = (path: string) => location.startsWith(path);

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 border-r bg-background flex-shrink-0 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b">
          <span className="font-serif text-xl font-bold text-primary">Kavita's Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/admin/dashboard">
            <Button
              variant={isActive("/admin/dashboard") ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <Link href="/admin/products">
            <Button
              variant={isActive("/admin/products") ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
            >
              <Package className="h-4 w-4" />
              Products
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button
              variant={isActive("/admin/orders") ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
            >
              <ShoppingBag className="h-4 w-4" />
              Orders
            </Button>
          </Link>
        </nav>
        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
