import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChefHat } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setIsScrolled(offset > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? "bg-white shadow-md py-3" : "bg-transparent py-4"
      }`}
    >
      <div className="container-custom flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2">
          <ChefHat size={32} className="text-brand-500" />
          <span className="font-montserrat font-bold text-xl text-brand-800">
            Ghar Ka Zaiqa
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#categories"
            className="text-gray-700 hover:text-brand-500 transition-colors"
          >
            Browse Categories
          </a>
          <a
            href="#how-it-works"
            className="text-gray-700 hover:text-brand-500 transition-colors"
          >
            How It Works
          </a>
          <a
            href="#post-order"
            className="text-brand-500 font-medium hover:text-brand-600 transition-colors"
          >
            Post an Order
          </a>
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          {/* <Button
            variant="outline"
            className="hidden sm:inline-flex"
            onClick={() => navigate("/login")}
          >
            Log In
          </Button> */}
          <Button
            className="bg-brand-500 hover:bg-brand-600"
            onClick={() => {
              localStorage.removeItem("authUser");
              navigate("/login");
              // window.location.href = "/login";
            }}
          >
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
