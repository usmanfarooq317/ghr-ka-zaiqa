import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Hero = () => {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("authUser");
  const email = storedUser ? JSON.parse(storedUser).email : null;
  const role = storedUser ? JSON.parse(storedUser).role : null;
  const chefCredit = storedUser ? Number(JSON.parse(storedUser).chef_credit) : 0.0;
  console.log(chefCredit)
  const chefMaxBal = storedUser
    ? Number(JSON.parse(storedUser).max_credit_bal_for_chef)
    : 5000;

  const handleClick = () => {
      console.log(chefCredit+", "+chefMaxBal+(chefCredit > chefMaxBal))
    const element = document.getElementById("featured-chefs");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    if (role === "customer") {
      navigate(`/orders?email=${email}&is_post=true`);
    }
    if (role === "chef") {
      if (chefCredit > chefMaxBal) {
        // Show toast if credit exceeds max allowed
        toast(
          "Your credit amount exceeds upper bound. Pay and contact Admin to view New Posts."
        );
        return;
      }else{
        navigate(`/orders?email=${email}&is_post=true`);
      }
    }
  };
  const handleViewOrders = () => {
    const element = document.getElementById("featured-chefs");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    navigate(`/orders?email=${email}&is_post=false`);
  };

  return (
    <section className="relative pt-24 pb-20 md:pt-32 md:pb-24">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>
        <img
          src="https://images.unsplash.com/photo-1606787366850-de6330128bfc?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80"
          alt="Delicious homemade food"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="container-custom relative z-10">
        <div className="max-w-2xl text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl mb-4 font-bold leading-tight animate-fade-in">
            {role === "chef"
              ? `Credit: PKR ${chefCredit}`
              : "Get Homemade Meals from Local Chefs"}
          </h1>
          <p
            className="text-xl md:text-2xl mb-8 text-gray-200 animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            {role === "chef"
              ? `Max credit allowed of PKR ${chefMaxBal}`
              : "Browse categories or post your own custom order."}
          </p>
          <div
            className="flex flex-col sm:flex-row gap-4 animate-fade-in mb-3"
            style={{ animationDelay: "0.4s" }}
          >
            {role === "customer" && (
              <Button
                size="lg"
                className="bg-brand-500 hover:bg-brand-600 text-white"
                onClick={() =>
                  document
                    .getElementById("post-order")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Create Your Order
              </Button>
            )}
            <Button
              size="lg"
              className="bg-brand-500 hover:bg-brand-600 text-white w-48"
              onClick={handleClick}
            >
              {/* Explore New Posts */}
              {role === "customer" ? "My Posts" : "New Posts"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent border-white text-white hover:bg-white"
              onClick={handleViewOrders}
            >
              View Orders <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;