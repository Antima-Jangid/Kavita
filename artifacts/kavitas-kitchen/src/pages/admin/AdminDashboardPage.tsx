import { IndianRupee, Package, ShoppingBag, Clock, CheckCircle, Grid, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetStoreSummary, useGetRecentOrders } from "@workspace/api-client-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export function AdminDashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useGetStoreSummary();
  const { data: recentOrders, isLoading: ordersLoading } = useGetRecentOrders();

  const stats = [
    { label: "Total Products", value: summary?.totalProducts ?? 0, icon: Package, color: "text-blue-600" },
    { label: "Total Orders", value: summary?.totalOrders ?? 0, icon: ShoppingBag, color: "text-purple-600" },
    { label: "Total Revenue", value: `₹${(summary?.totalRevenue ?? 0).toFixed(0)}`, icon: IndianRupee, color: "text-green-600" },
    { label: "Pending Orders", value: summary?.pendingOrders ?? 0, icon: Clock, color: "text-yellow-600" },
    { label: "Delivered", value: summary?.deliveredOrders ?? 0, icon: CheckCircle, color: "text-green-600" },
    { label: "Categories", value: summary?.totalCategories ?? 0, icon: Grid, color: "text-primary" },
    { label: "Avg Order Value", value: `₹${(summary?.averageOrderValue ?? 0).toFixed(0)}`, icon: TrendingUp, color: "text-accent" },
  ];

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome back, Kavita!</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {summaryLoading
            ? Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
            : stats.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="bg-card border rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-2xl font-bold mt-1">{value}</p>
                    </div>
                    <div className={color}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              ))}
        </div>

        <div className="bg-card border rounded-xl">
          <div className="p-6 pb-3">
            <h2 className="font-serif font-bold text-lg">Recent Orders</h2>
          </div>
          {ordersLoading ? (
            <div className="p-6 pt-0 space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14 rounded-lg" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-t">
                  <tr className="text-muted-foreground text-xs">
                    <th className="text-left px-6 py-3 font-medium">Order ID</th>
                    <th className="text-left px-6 py-3 font-medium">Customer</th>
                    <th className="text-left px-6 py-3 font-medium">Amount</th>
                    <th className="text-left px-6 py-3 font-medium">Status</th>
                    <th className="text-left px-6 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(recentOrders ?? []).map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs">#{order.id}</td>
                      <td className="px-6 py-3">
                        <div>
                          <p className="font-medium">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-3 font-semibold">₹{order.totalAmount.toFixed(0)}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[order.status] ?? ""}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-muted-foreground text-xs">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!recentOrders || recentOrders.length === 0) && (
                <p className="text-center text-muted-foreground py-8">No orders yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
