import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Mail, Phone, Lock, Banknote } from "lucide-react";
// Import your signup API and useMutation hook
import { useMutation } from "@tanstack/react-query";
import { chefSignup } from "@/apis/chef";
import { toast } from "sonner";

interface ChefRegistrationFormProps {
  onBackToLogin: () => void;
}

const ChefRegistrationForm: React.FC<ChefRegistrationFormProps> = ({
  onBackToLogin,
}) => {
  // State for form fields
  const [form, setForm] = useState({
    chefName: "",
    email: "",
    contact: "",
    gender: "",
    password: "",
    bankTitle: "",
    accountNumber: "",
    foodCategory: "",
    specialization: "",
  });

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  // Mutation for signup
  // Import toast

  const mutation = useMutation({
    mutationFn: chefSignup,
    onSuccess: (data) => {
      const message =
        data?.message ||
        data?.msg ||
        "Registration successful! Please login with your email to proceed.";
      toast.success(message);
    },
    onError: (err: any) => {
      const errorMsg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Registration failed. Please try again.";
      toast.error(errorMsg);
    },
  });

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Map form fields to API payload
    const payload = {
      email: form.email,
      password: form.password,
      name: form.chefName,
      phone: form.contact,
      address: "hello",
      role: "chef",
    };
    mutation.mutate(payload);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      {/* Chef Name */}
      <div className="space-y-2">
        <label htmlFor="chefName" className="text-sm font-medium text-gray-700">
          Chef Name
        </label>
        <div className="relative">
          <User
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <Input
            id="chefName"
            type="text"
            placeholder="Full Name"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
            value={form.chefName}
            onChange={handleChange}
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
            type="email"
            placeholder="Email Address"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
            value={form.email}
            onChange={handleChange}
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
            type="tel"
            placeholder="Phone Number"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
            value={form.contact}
            onChange={handleChange}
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
          className="w-full pl-3 py-2 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          required
          value={form.gender}
          onChange={handleChange}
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
            type="password"
            placeholder="Password"
            className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
            required
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {/*
  <div className="space-y-2 p-4 border border-gray-200 rounded-lg bg-gray-50">
    <h3 className="font-medium text-gray-700">Bank Details</h3>

    <div className="space-y-2">
      <label
        htmlFor="bankTitle"
        className="text-sm font-medium text-gray-700"
      >
        Bank Title
      </label>
      <div className="relative">
        <Banknote
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <Input
          id="bankTitle"
          type="text"
          placeholder="Bank Name"
          className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          required
          value={form.bankTitle}
          onChange={handleChange}
        />
      </div>
    </div>

    <div className="space-y-2">
      <label
        htmlFor="accountNumber"
        className="text-sm font-medium text-gray-700"
      >
        Account Number
      </label>
      <div className="relative">
        <Banknote
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <Input
          id="accountNumber"
          type="text"
          placeholder="Account Number"
          className="pl-10 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          required
          value={form.accountNumber}
          onChange={handleChange}
        />
      </div>
    </div>
  </div>


      
      <div className="space-y-2">
        <label
          htmlFor="foodCategory"
          className="text-sm font-medium text-gray-700"
        >
          Food Category
        </label>
        <select
          id="foodCategory"
          className="w-full pl-3 py-2 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          required
          value={form.foodCategory}
          onChange={handleChange}
        >
          <option value="">Select Category</option>
          <option value="indian">Indian</option>
          <option value="chinese">Chinese</option>
          <option value="italian">Italian</option>
          <option value="mexican">Mexican</option>
          <option value="desserts">Desserts</option>
        </select>
      </div>

      */}

      {/* Specialization */}
      <div className="space-y-2">
        <label
          htmlFor="specialization"
          className="text-sm font-medium text-gray-700"
        >
          Specialization (Optional)
        </label>
        <textarea
          id="specialization"
          placeholder="What special dishes are you known for?"
          className="w-full px-3 py-2 bg-[#F5F7FA] border border-gray-200 focus:border-brand-500 focus:ring focus:ring-brand-500 focus:ring-opacity-20 rounded-lg"
          rows={3}
          value={form.specialization}
          onChange={handleChange}
        />
      </div>

      {/* Register Button */}
      <Button
        type="submit"
        className="w-full bg-brand-500 hover:bg-brand-600 text-white uppercase font-medium py-2 rounded-lg transition-colors"
        disabled={mutation.isLoading}
      >
        {mutation.isLoading ? "Registering..." : "Register"}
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

export default ChefRegistrationForm;
