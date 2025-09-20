import React from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SearchBar from "@/components/SearchBar";
import CategoriesGrid from "@/components/CategoriesGrid";
import CreateOrderCard from "@/components/CreateOrderCard";
import HowItWorks from "@/components/HowItWorks";
import FeaturedChefs from "@/components/FeaturedChefs";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ListOrdered } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <div className="bg-white">
        {/* <SearchBar /> */}
        <CategoriesGrid />
        <CreateOrderCard />
        <HowItWorks />
        {/* <FeaturedChefs /> */}
        <Testimonials />
        {/* <div className="container mx-auto py-8 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/login" className="btn-primary inline-block">
            Go to Login Page
          </Link>
        </div> */}
        <Footer />
      </div>
    </div>
  );
};

export default Index;
