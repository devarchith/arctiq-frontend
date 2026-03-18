"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter.")
    .regex(/[0-9]/, "Must contain at least one number."),
});

type SignupFormData = z.infer<typeof signupSchema>;

function getPasswordStrength(password: string): { label: string; color: string; width: string } {
  if (!password) return { label: "", color: "bg-[#1a1a1a]", width: "0%" };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: "Weak", color: "bg-[#8b3535]", width: "25%" };
  if (score <= 2) return { label: "Fair", color: "bg-[#8b6535]", width: "50%" };
  if (score <= 3) return { label: "Good", color: "bg-[#6d8b35]", width: "75%" };
  return { label: "Strong", color: "bg-[#3d8b6d]", width: "100%" };
}

export default function SignupPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    try {
      const result = await authApi.signup(data);
      setAuth(result.user, result.accessToken, result.refreshToken);
      toast.success(`Welcome to ARCTIQ, ${result.user.name.split(" ")[0]}.`);
      router.push("/");
    } catch (err: unknown) {
      const message =
        err &&
        typeof err === "object" &&
        "response" in err &&
        err.response &&
        typeof err.response === "object" &&
        "data" in err.response &&
        err.response.data &&
        typeof err.response.data === "object" &&
        "message" in err.response.data
          ? String(err.response.data.message)
          : "Failed to create account. Please try again.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Left Panel — Brand */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-16">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg, #0d0b09 0%, #0a0a0a 50%, #0d1a22 100%)",
          }}
        />
        <div className="grain-overlay" />

        <Link
          href="/"
          className="relative z-10 text-[#f5f0eb] font-bold tracking-[0.35em] text-xl hover:text-[#b8d4e8] transition-colors"
        >
          ARCTIQ
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col gap-6"
        >
          <Snowflake className="w-8 h-8 text-[#8b7355]/40" strokeWidth={1} />
          <blockquote
            className="text-[#f5f0eb] leading-tight"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(1.8rem, 3vw, 2.8rem)",
              fontStyle: "italic",
            }}
          >
            Made for
            <br />
            the Bold.
          </blockquote>
          <p className="text-[#555555] text-sm leading-relaxed max-w-xs">
            Join ARCTIQ and get early access to new drops, exclusive offers, and
            editorial collections.
          </p>
          <div className="flex flex-col gap-2 mt-2">
            {[
              "Early access to new collections",
              "Exclusive member pricing",
              "Free express shipping on first order",
            ].map((perk) => (
              <div key={perk} className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-[#8b7355]" />
                <span className="text-[#777777] text-xs">{perk}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="relative z-10">
          <p className="text-eyebrow text-[#333333]">
            NITI & RAMI COLLECTIONS — WINTER 2025
          </p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <Link
          href="/"
          className="lg:hidden text-[#f5f0eb] font-bold tracking-[0.35em] text-lg mb-12 hover:text-[#b8d4e8] transition-colors"
        >
          ARCTIQ
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-sm w-full mx-auto lg:mx-0"
        >
          <div className="flex flex-col gap-2 mb-10">
            <span className="text-eyebrow text-[#555555]">JOIN ARCTIQ</span>
            <h1
              className="text-[#f5f0eb]"
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
              }}
            >
              Create Account
            </h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-eyebrow text-[#555555]">FULL NAME</label>
              <input
                {...register("name")}
                type="text"
                autoComplete="name"
                placeholder="Your Name"
                className={cn(
                  "bg-transparent border px-4 py-3.5 text-[#f5f0eb] text-sm placeholder-[#333333] focus:outline-none transition-colors",
                  errors.name
                    ? "border-[#8b3535] focus:border-[#8b3535]"
                    : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
                )}
              />
              {errors.name && (
                <p className="text-xs text-[#8b3535]">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-eyebrow text-[#555555]">EMAIL</label>
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="your@email.com"
                className={cn(
                  "bg-transparent border px-4 py-3.5 text-[#f5f0eb] text-sm placeholder-[#333333] focus:outline-none transition-colors",
                  errors.email
                    ? "border-[#8b3535] focus:border-[#8b3535]"
                    : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
                )}
              />
              {errors.email && (
                <p className="text-xs text-[#8b3535]">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-eyebrow text-[#555555]">PASSWORD</label>
              <div className="relative">
                <input
                  {...register("password", {
                    onChange: (e) => setPasswordValue(e.target.value),
                  })}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  className={cn(
                    "w-full bg-transparent border px-4 py-3.5 pr-12 text-[#f5f0eb] text-sm placeholder-[#333333] focus:outline-none transition-colors",
                    errors.password
                      ? "border-[#8b3535] focus:border-[#8b3535]"
                      : "border-[#1a1a1a] focus:border-[#f5f0eb]/30"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444444] hover:text-[#f5f0eb] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>

              {/* Password strength */}
              {passwordValue && (
                <div className="flex flex-col gap-1 mt-1">
                  <div className="w-full h-0.5 bg-[#1a1a1a] overflow-hidden">
                    <div
                      className={cn("h-full transition-all duration-300", strength.color)}
                      style={{ width: strength.width }}
                    />
                  </div>
                  <span className="text-xs text-[#555555]">
                    Password strength:{" "}
                    <span className="text-[#999999]">{strength.label}</span>
                  </span>
                </div>
              )}

              {errors.password && (
                <p className="text-xs text-[#8b3535]">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest flex items-center justify-center gap-3 hover:bg-[#b8d4e8] transition-colors duration-300 disabled:opacity-60 disabled:pointer-events-none mt-2"
            >
              {isLoading ? "CREATING ACCOUNT..." : (
                <>
                  CREATE ACCOUNT
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-[#1a1a1a]" />
            <span className="text-eyebrow text-[#333333]">OR</span>
            <div className="flex-1 h-px bg-[#1a1a1a]" />
          </div>

          <button
            type="button"
            className="w-full py-3.5 border border-[#1a1a1a] text-[#777777] text-sm flex items-center justify-center gap-3 hover:border-[#2a2a2a] hover:text-[#f5f0eb] transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-[#555555] mt-8">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#f5f0eb] hover:text-[#b8d4e8] transition-colors"
            >
              Sign in
            </Link>
          </p>

          <p className="text-center text-xs text-[#333333] mt-4 leading-relaxed">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-[#555555] transition-colors">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-[#555555] transition-colors">
              Privacy Policy
            </Link>
            .
          </p>
        </motion.div>
      </div>
    </div>
  );
}
