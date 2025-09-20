import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Lock } from "lucide-react";
import { CustomerLoginRequest, CustomerLoginResponse } from "@/types/customer";
import { customerLogin } from "@/apis/customer";
import { chefLogin } from "@/apis/chef";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";

type UserType = "customer" | "chef"; // Remove "admin"

interface LoginFormProps {
  userType: UserType;
}

const LoginForm: React.FC<LoginFormProps> = ({ userType }) => {
  const navigate = useNavigate();

  // Select login function based on userType
  const loginFn = userType === "chef" ? chefLogin : customerLogin; // Can later add `adminLogin` if needed

  // Import toast if not already imported

  const mutation = useMutation<
    CustomerLoginResponse,
    any,
    CustomerLoginRequest
  >({
    mutationFn: loginFn,
    onSuccess: (data) => {
      // Save data to localStorage with a common key for all user types
      localStorage.setItem("authUser", JSON.stringify(data));
      toast({
        title: "Login Successful",
        description: `Welcome back!`,
        status: "success",
      });
      navigate("/");
    },
    onError: (error) => {
      console.error("Login error:", error);
      toast({
        title: "Login Failed",
        description: error?.message || "Login failed. Please try again.",
        status: "error",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload: CustomerLoginRequest = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email Field */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          {userType.charAt(0).toUpperCase() + userType.slice(1)} E-mail
        </label>
        <div className="relative">
          <Mail
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Email Address"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-[#f56116] focus:ring focus:ring-[#f56116] focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Password
        </label>
        <div className="relative">
          <Lock
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Password"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-[#f56116] focus:ring focus:ring-[#f56116] focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={mutation.isLoading}
        className="w-full bg-[#f56116] hover:bg-brand-600 text-white uppercase font-medium py-2 rounded-lg transition-colors disabled:opacity-50"
      >
        {mutation.isLoading ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
};

export default LoginForm;
