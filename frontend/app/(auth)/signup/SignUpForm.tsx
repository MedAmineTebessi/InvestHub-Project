"use client";
import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/app/api/auth/auth";
import { useRouter } from "next/navigation";

export default function SignUpForm() {
  const [formData, setFormData] = useState({
    email: "",
    firstname: "",
    lastname: "",
    password: "",
    RemeberMe: false,
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "A valid email is required.";
    }
    if (!formData.firstname.trim()) {
      newErrors.firstname = "First name is required.";
    }
    if (!formData.lastname.trim()) {
      newErrors.lastname = "Last name is required.";
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }
    return newErrors;
  };

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    try {
      const data = await signUp(formData);
      console.log("signed up suceesfully", data);

      if (data.message == "Success") {
        router.push("/customonboarding");
        console.log("user data", data.userData);
      }
    } catch (error) {
      console.error("Signup failed:", error);
      setErrors({
        form: error?.response?.data?.message || "Something went wrong",
      });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-8">
      <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">
        Create your Account
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">
              Email Address <span className="text-red-500">*</span>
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

          {/* Name Fields */}
          <div className="flex gap-4">
            <div className="w-1/2">
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="firstname"
              >
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                id="firstname"
                name="firstname"
                className="form-input w-full"
                type="text"
                value={formData.firstname}
                onChange={handleChange}
              />
              {errors.firstname && (
                <p className="text-red-500 text-sm">{errors.firstname}</p>
              )}
            </div>
            <div className="w-1/2">
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="lastname"
              >
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                id="lastname"
                name="lastname"
                className="form-input w-full"
                type="text"
                value={formData.lastname}
                onChange={handleChange}
              />
              {errors.lastname && (
                <p className="text-red-500 text-sm">{errors.lastname}</p>
              )}
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="password"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              className="form-input w-full"
              type="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="on"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}
          </div>
        </div>

        {/* RemeberMe */}
        <div className="flex items-center justify-between mt-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              name="subscribe"
              checked={formData.RemeberMe}
              onChange={handleChange}
              className="form-checkbox"
            />
            <span className="text-sm ml-2">Remeber me.</span>
          </label>
          <button
            type="submit"
            className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white ml-3"
          >
            Sign Up
          </button>
        </div>
      </form>
      {errors.form && (
        <p className="text-red-500 text-sm mb-4">{errors.form}</p>
      )}

      {/* Footer */}
      <div className="pt-5 mt-6 border-t border-gray-100 dark:border-gray-700/60">
        <div className="text-sm">
          Have an account?{" "}
          <Link
            className="font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400"
            href="/signin"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
