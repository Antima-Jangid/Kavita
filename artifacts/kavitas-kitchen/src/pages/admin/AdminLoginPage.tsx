import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminLogin } from "@workspace/api-client-react";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { useToast } from "@/hooks/use-toast";

export function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const { login } = useAdminAuth();
  const { toast } = useToast();

  const adminLogin = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
      },
      onError: () => {
        toast({ title: "Invalid password", description: "Please check your credentials.", variant: "destructive" });
      }
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-950 via-orange-900 to-red-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-card border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-serif font-bold">Kavita's Kitchen</h1>
          <p className="text-muted-foreground text-sm mt-1">Admin Panel</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            adminLogin.mutate({ data: { password } });
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="password">Admin Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1"
              placeholder="Enter admin password"
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={adminLogin.isPending}
          >
            {adminLogin.isPending ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Default password: kavita@admin2024
        </p>
      </div>
    </div>
  );
}
