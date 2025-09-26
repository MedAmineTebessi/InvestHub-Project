"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/app/api/auth/auth"; 

export default function SignInForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "A valid email is required.";
    }
    if (!formData.password) {
      newErrors.password = "Password is required.";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setLoading(true);
      const data = await signIn(formData);
      console.log("Sign in successful", data);

      if (data.message === "Success") {
        router.push("/profile"); 
      }
    } catch (error: any) {
      console.error("Sign in failed:", error);
      setErrors({
        form: error?.response?.data?.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-8">
      <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">
        Welcome back!
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              className="form-input w-full"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              className="form-input w-full"
              type="password"
              autoComplete="on"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="mr-1">
            <Link
              className="text-sm underline hover:no-underline"
              href="/reset-password"
            >
              Forgot Password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white ml-3"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>

        {errors.form && (
          <p className="text-red-500 text-sm mt-4">{errors.form}</p>
        )}
      </form>

      <div className="pt-5 mt-6 border-t border-gray-100 dark:border-gray-700/60">
        <div className="text-sm">
          Don&apos;t have an account?{" "}
          <Link
            className="font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400"
            href="/signup"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
