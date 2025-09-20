import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pen } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { createOrder } from "@/apis/customer";
import { OrderPayload } from "@/types/customer";
import { toast } from "sonner";

const CreateOrderCard = () => {
  const storedUser = localStorage.getItem("authUser");
  const role = storedUser ? JSON.parse(storedUser).role : null;
  return (
    <>
      {role === "customer" && (
        <section id="post-order" className="py-16 container-custom">
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-8 md:p-12 flex flex-col md:flex-row items-center">
              <div className="flex-1 text-white mb-8 md:mb-0">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Post Your Custom Order
                </h2>
                <p className="text-lg opacity-90 mb-6 max-w-xl">
                  Looking for something specific? Create your custom food order
                  and let local chefs propose their best offers.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-brand-600 font-bold mr-3 text-sm">
                      ✓
                    </div>
                    <span>Get multiple proposals from chefs</span>
                  </li>
                  <li className="flex items-center">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-brand-600 font-bold mr-3 text-sm">
                      ✓
                    </div>
                    <span>Customize according to your preferences</span>
                  </li>
                  <li className="flex items-center">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-brand-600 font-bold mr-3 text-sm">
                      ✓
                    </div>
                    <span>Set your own budget and timeline</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-lg w-full md:w-auto md:min-w-[350px]">
                <OrderForm />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

const OrderForm = () => {
  const user = localStorage.getItem("authUser");
  const parsedUser = user ? JSON.parse(user) : null;
  const user_email = user ? parsedUser.email : "";
  const user_id = parsedUser ? parsedUser.id : "";
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    address: "",
    category: "",
    description: "",
    food_name: "",
    quantity: "1",
    budget: "1",
    delivery_time: "2025-06-01T13:30:00.000Z",
    delivery_address: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      toast.success("Your custom order was posted successfully!");
    },
    onError: (err: unknown) => {
      const errorMessage =
        err && typeof err === "object" && "message" in err
          ? (err as { message?: string }).message
          : "Something went wrong while posting your order.";
      toast.error(errorMessage);
      console.error("Order failed:", err);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const quantity = parseInt(formData.quantity, 10);
    const budget = parseFloat(formData.budget);
    const deliveryTimeISO = formData.delivery_time;

    if (isNaN(budget) || !formData.delivery_time) {
      console.error("Invalid budget or delivery_time");
      return;
    }

    const payload: OrderPayload = {
      email: user_email,
      order: {
        food_name: formData.food_name,
        category: formData.category,
        quantity,
        budget,
        description: formData.description,
        delivery_time: formData.delivery_time,
        delivery_address: formData.address,
        is_post: true,
        // chef_id: user_id,
        // chef_ids: [],
      },
    };

    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-6 flex items-center gap-2">
        <Pen className="text-brand-500" size={24} />
        <h3 className="text-xl font-semibold text-gray-800">Quick Request</h3>
      </div>

      {/* <div>
        <Label htmlFor="name">Your Name</Label>
        <Input
          id="name"
          name="name"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div> */}

      <div>
        <Label htmlFor="name">Food Name</Label>
        <Input
          id="food_name"
          name="food_name"
          placeholder="Enter your food name"
          value={formData.food_name}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={user_email}
          disabled
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          name="phone"
          placeholder="Your contact number"
          value={formData.phone}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <Label htmlFor="address">Complete Address</Label>
        <Input
          id="address"
          name="address"
          placeholder="Enter your delivery address"
          value={formData.address}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <Label htmlFor="category">Food Category</Label>
        <Select
          value={formData.category}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, category: value }))
          }
        >
          <SelectTrigger id="category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="haleem">Haleem</SelectItem>
            <SelectItem value="pizza">Pizza</SelectItem>
            <SelectItem value="non-veg">Non Veg</SelectItem>
            <SelectItem value="biryani">Biryani</SelectItem>
            <SelectItem value="drinks">Drinks</SelectItem>
            <SelectItem value="desserts">Desserts</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="description">Your Requirements</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Describe your food order, quantity, budget, etc."
          value={formData.description}
          onChange={handleChange}
          rows={3}
          required
        />
      </div>

      <Button type="submit" className="w-full bg-brand-500 hover:bg-brand-600">
        Post Your Order
      </Button>
    </form>
  );
};

export default CreateOrderCard;
