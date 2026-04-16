import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  useGetProduct, useCreateProduct, useUpdateProduct, useListCategories,
  getListProductsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  discountedPrice: string;
  categoryId: string;
  imageUrl: string;
  inStock: boolean;
  stockQty: string;
  featured: boolean;
  weight: string;
}

const DEFAULT_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  discountedPrice: "",
  categoryId: "",
  imageUrl: "",
  inStock: true,
  stockQty: "100",
  featured: false,
  weight: "",
};

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== "new";
  const productId = isEdit ? parseInt(id, 10) : 0;
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [form, setForm] = useState<ProductFormData>(DEFAULT_FORM);

  const { data: product, isLoading: productLoading } = useGetProduct(productId, {
    query: { enabled: isEdit && !!productId }
  });

  const { data: categories } = useListCategories();

  useEffect(() => {
    if (product && isEdit) {
      setForm({
        name: product.name,
        description: product.description,
        price: String(product.price),
        discountedPrice: product.discountedPrice ? String(product.discountedPrice) : "",
        categoryId: String(product.categoryId),
        imageUrl: product.imageUrl,
        inStock: product.inStock,
        stockQty: String(product.stockQty),
        featured: product.featured,
        weight: product.weight ?? "",
      });
    }
  }, [product, isEdit]);

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "Product created successfully!" });
        navigate("/admin/products");
      },
      onError: () => toast({ title: "Failed to create product", variant: "destructive" })
    }
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "Product updated successfully!" });
        navigate("/admin/products");
      },
      onError: () => toast({ title: "Failed to update product", variant: "destructive" })
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      discountedPrice: form.discountedPrice ? parseFloat(form.discountedPrice) : null,
      categoryId: parseInt(form.categoryId, 10),
      imageUrl: form.imageUrl,
      imageUrls: form.imageUrl ? [form.imageUrl] : [],
      inStock: form.inStock,
      stockQty: parseInt(form.stockQty, 10),
      featured: form.featured,
      weight: form.weight || null,
    };

    if (isEdit) {
      updateProduct.mutate({ id: productId, data: payload });
    } else {
      createProduct.mutate({ data: payload });
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <AdminLayout>
      <div className="p-6 space-y-6 max-w-2xl">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin/products")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-serif font-bold">{isEdit ? "Edit Product" : "Add Product"}</h1>
        </div>

        {isEdit && productLoading ? (
          <div className="space-y-4"><Skeleton className="h-64 rounded-xl" /></div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-card border rounded-xl p-6 space-y-4">
              <h2 className="font-semibold">Basic Info</h2>
              <div>
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required rows={3} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="categoryId">Category</Label>
                <Select value={form.categoryId} onValueChange={v => setForm(f => ({ ...f, categoryId: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categories ?? []).map(cat => (
                      <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="bg-card border rounded-xl p-6 space-y-4">
              <h2 className="font-semibold">Pricing & Stock</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Original Price (₹)</Label>
                  <Input id="price" type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="discountedPrice">Discounted Price (₹)</Label>
                  <Input id="discountedPrice" type="number" step="0.01" value={form.discountedPrice} onChange={e => setForm(f => ({ ...f, discountedPrice: e.target.value }))} className="mt-1" placeholder="Optional" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="stockQty">Stock Quantity</Label>
                  <Input id="stockQty" type="number" value={form.stockQty} onChange={e => setForm(f => ({ ...f, stockQty: e.target.value }))} required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="weight">Weight/Pack Size</Label>
                  <Input id="weight" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="mt-1" placeholder="e.g. 250g" />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch id="inStock" checked={form.inStock} onCheckedChange={v => setForm(f => ({ ...f, inStock: v }))} />
                  <Label htmlFor="inStock">In Stock</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="featured" checked={form.featured} onCheckedChange={v => setForm(f => ({ ...f, featured: v }))} />
                  <Label htmlFor="featured">Featured / Best Seller</Label>
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-xl p-6 space-y-4">
              <h2 className="font-semibold">Image</h2>
              <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} required className="mt-1" placeholder="https://..." />
              </div>
              {form.imageUrl && (
                <img src={form.imageUrl} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
              )}
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={isPending || !form.categoryId} className="flex-1">
                {isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/admin/products")}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
