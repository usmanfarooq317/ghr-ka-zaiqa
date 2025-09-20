import { customerSignup } from "@/apis/customer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerSignupRequest } from "@/types/customer";
import { useMutation } from "@tanstack/react-query";
import { FileText, Lock, Mail, Phone, User } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";

interface CustomerRegistrationFormProps {
  onBackToLogin: () => void;
}

const CustomerRegistrationForm: React.FC<CustomerRegistrationFormProps> = ({
  onBackToLogin,
}) => {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (data: CustomerSignupRequest) => customerSignup(data),
    onSuccess: () => {
      toast({
        title: "Signup successful!",
        description: "You can now log in to your account.",
        variant: "success",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Signup failed",
        description: error?.message || "Something went wrong.",
        variant: "destructive",
      });
      console.error("Signup failed", error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const payload: unknown = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("contact") as string,
      address: formData.get("address") as string,
      password: formData.get("password") as string,
      role: "customer",
    };

    mutation.mutate(payload);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      {/* Name */}
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-gray-700">
          Name
        </label>
        <div className="relative">
          <User
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Full Name"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Email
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
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Contact */}
      <div className="space-y-2">
        <label htmlFor="contact" className="text-sm font-medium text-gray-700">
          Contact (Phone)
        </label>
        <div className="relative">
          <Phone
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <Input
            id="contact"
            name="contact"
            type="tel"
            placeholder="Phone Number"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <label htmlFor="gender" className="text-sm font-medium text-gray-700">
          Gender
        </label>
        <select
          id="gender"
          name="gender"
          className="w-full pl-3 py-2 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          required
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Password */}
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
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
          />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-2">
        <label htmlFor="address" className="text-sm font-medium text-gray-700">
          Address
        </label>
        <div className="relative">
          <FileText
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <textarea
            id="address"
            name="address"
            placeholder="Full Address"
            className="w-full pl-10 px-3 py-2 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            rows={3}
            required
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full bg-brand-500 hover:bg-brand-600 text-white uppercase font-medium py-2 rounded-lg transition-colors"
      >
        Sign Up
      </Button>

      {/* Back to Login Link */}
      <div className="text-center">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-brand-500 hover:underline"
        >
          Back to Login
        </button>
      </div>
    </form>
  );
};

export default CustomerRegistrationForm;
