"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  User,
  Package,
  Lock,
  ChevronRight,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/ui/LoadingSkeleton";
import { useAuthStore } from "@/store/auth-store";
import { userApi, ordersApi, authApi } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";

type Tab = "profile" | "orders" | "password";

// ─── Schemas ──────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  avatarUrl: z.string().url("Invalid URL.").optional().or(z.literal("")),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter.")
    .regex(/[0-9]/, "Must contain at least one number."),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

// ─── Status Badge ──────────────────────────────────────────────────────────

const statusColors: Record<string, string> = {
  PENDING: "text-[#8b6535] bg-[#1a1207]",
  PROCESSING: "text-[#6d7a8b] bg-[#0d1017]",
  SHIPPED: "text-[#6d8b6d] bg-[#0d170d]",
  DELIVERED: "text-[#3d8b6d] bg-[#0a1a14]",
  CANCELLED: "text-[#8b3535] bg-[#1a0d0d]",
};

function StatusBadge({ status }: { status: string }) {
  const cls = statusColors[status.toUpperCase()] ?? "text-[#777777] bg-[#1a1a1a]";
  return (
    <span className={cn("text-eyebrow px-2 py-1 text-[10px]", cls)}>
      {status}
    </span>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────

function ProfileTab() {
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", avatarUrl: user?.avatarUrl ?? "" },
  });

  useEffect(() => {
    if (user) reset({ name: user.name, avatarUrl: user.avatarUrl ?? "" });
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const updated = await userApi.update({
        name: data.name,
        avatarUrl: data.avatarUrl || undefined,
      });
      setUser(updated);
      toast.success("Profile updated.");
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-lg flex flex-col gap-8">
      {/* Avatar preview */}
      <div className="flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] overflow-hidden flex items-center justify-center flex-shrink-0">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-[#444444]" strokeWidth={1.5} />
          )}
        </div>
        <div>
          <p className="text-[#f5f0eb] font-medium">{user?.name}</p>
          <p className="text-[#555555] text-sm">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-eyebrow text-[#555555]">FULL NAME</label>
          <input
            {...register("name")}
            type="text"
            className={cn(
              "bg-transparent border px-4 py-3.5 text-[#f5f0eb] text-sm focus:outline-none transition-colors",
              errors.name ? "border-[#8b3535]" : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
            )}
          />
          {errors.name && <p className="text-xs text-[#8b3535]">{errors.name.message}</p>}
        </div>

        {/* Avatar URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-eyebrow text-[#555555]">AVATAR URL</label>
          <input
            {...register("avatarUrl")}
            type="url"
            placeholder="https://..."
            className={cn(
              "bg-transparent border px-4 py-3.5 text-[#f5f0eb] text-sm placeholder-[#333333] focus:outline-none transition-colors",
              errors.avatarUrl ? "border-[#8b3535]" : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
            )}
          />
          {errors.avatarUrl && <p className="text-xs text-[#8b3535]">{errors.avatarUrl.message}</p>}
        </div>

        {/* Email (read-only) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-eyebrow text-[#555555]">EMAIL</label>
          <input
            value={user?.email ?? ""}
            readOnly
            className="bg-transparent border border-[#1a1a1a] px-4 py-3.5 text-[#444444] text-sm cursor-not-allowed"
          />
          <p className="text-xs text-[#333333]">Email cannot be changed.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-fit px-8 py-3.5 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest hover:bg-[#b8d4e8] transition-colors disabled:opacity-50"
        >
          {isLoading ? "SAVING..." : "SAVE CHANGES"}
        </button>
      </form>
    </div>
  );
}

// ─── Orders Tab ───────────────────────────────────────────────────────────

function OrdersTab() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useQuery({
    queryKey: ["orders", page],
    queryFn: () => ordersApi.list(page, 10),
    staleTime: 60 * 1000,
  });

  const orders = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border border-[#1a1a1a] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center">
        <Package className="w-10 h-10 text-[#333333] mx-auto mb-4" strokeWidth={1} />
        <p className="text-[#555555] text-sm">No orders yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {orders.map((order, i) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="border border-[#1a1a1a] hover:border-[#2a2a2a] transition-colors group"
        >
          <div className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <span className="text-[#f5f0eb] text-sm font-medium">
                    #{order.orderNumber}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-[#555555] text-xs">
                  {new Date(order.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#f5f0eb] text-sm font-medium">
                  {formatPrice(order.total)}
                </span>
                <ChevronRight className="w-4 h-4 text-[#333333] group-hover:text-[#f5f0eb] transition-colors" strokeWidth={1.5} />
              </div>
            </div>

            {/* Items summary */}
            <div className="flex flex-wrap gap-1.5">
              {order.items.slice(0, 3).map((item) => (
                <span key={item.id} className="text-xs text-[#555555] bg-[#111111] px-2 py-0.5">
                  {item.productTitle}
                  {order.items.length > 1 && ` ×${item.quantity}`}
                </span>
              ))}
              {order.items.length > 3 && (
                <span className="text-xs text-[#444444]">
                  +{order.items.length - 3} more
                </span>
              )}
            </div>

            {order.trackingNumber && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#444444]">Tracking:</span>
                <span className="text-xs text-[#b8d4e8] flex items-center gap-1">
                  {order.trackingNumber}
                  <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                </span>
              </div>
            )}
          </div>
        </motion.div>
      ))}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 border border-[#1a1a1a] text-eyebrow text-[#555555] hover:text-[#f5f0eb] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            PREV
          </button>
          <span className="text-[#555555] text-sm">
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 border border-[#1a1a1a] text-eyebrow text-[#555555] hover:text-[#f5f0eb] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            NEXT
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Password Tab ─────────────────────────────────────────────────────────

function PasswordTab() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = async (data: PasswordFormData) => {
    setIsLoading(true);
    try {
      await userApi.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Password updated successfully.");
      reset();
    } catch {
      toast.error("Failed to update password. Check your current password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {[
          { id: "currentPassword" as const, label: "CURRENT PASSWORD", placeholder: "••••••••", auto: "current-password" },
          { id: "newPassword" as const, label: "NEW PASSWORD", placeholder: "Min. 8 characters", auto: "new-password" },
          { id: "confirmPassword" as const, label: "CONFIRM NEW PASSWORD", placeholder: "••••••••", auto: "new-password" },
        ].map(({ id, label, placeholder, auto }) => (
          <div key={id} className="flex flex-col gap-1.5">
            <label className="text-eyebrow text-[#555555]">{label}</label>
            <input
              {...register(id)}
              type="password"
              autoComplete={auto}
              placeholder={placeholder}
              className={cn(
                "bg-transparent border px-4 py-3.5 text-[#f5f0eb] text-sm placeholder-[#333333] focus:outline-none transition-colors",
                errors[id] ? "border-[#8b3535]" : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
              )}
            />
            {errors[id] && (
              <p className="text-xs text-[#8b3535]">{errors[id]!.message}</p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={isLoading}
          className="w-fit px-8 py-3.5 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest hover:bg-[#b8d4e8] transition-colors disabled:opacity-50"
        >
          {isLoading ? "UPDATING..." : "UPDATE PASSWORD"}
        </button>
      </form>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // ignore
    }
    clearAuth();
    toast.success("Logged out.");
    router.push("/");
  };

  if (!isAuthenticated) return null;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile Info", icon: <User className="w-4 h-4" strokeWidth={1.5} /> },
    { id: "orders", label: "Order History", icon: <Package className="w-4 h-4" strokeWidth={1.5} /> },
    { id: "password", label: "Password", icon: <Lock className="w-4 h-4" strokeWidth={1.5} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-10">
          <div className="max-w-7xl mx-auto flex items-end justify-between">
            <div className="flex flex-col gap-2">
              <span className="text-eyebrow text-[#555555]">ACCOUNT</span>
              <h1
                className="text-[#f5f0eb] leading-none"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(2rem, 4vw, 2.8rem)",
                }}
              >
                {user?.name ?? "My Account"}
              </h1>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-[#555555] text-eyebrow hover:text-[#f5f0eb] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              SIGN OUT
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-10">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Tab list */}
            <aside className="flex lg:flex-col gap-1 lg:w-52 lg:flex-shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 text-sm transition-all duration-200 text-left",
                    activeTab === tab.id
                      ? "text-[#f5f0eb] bg-[#111111] border-l-2 border-[#b8d4e8]"
                      : "text-[#555555] hover:text-[#999999] hover:bg-[#0d0d0d]"
                  )}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </aside>

            {/* Tab content */}
            <div className="flex-1 min-w-0">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === "profile" && <ProfileTab />}
                {activeTab === "orders" && <OrdersTab />}
                {activeTab === "password" && <PasswordTab />}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
