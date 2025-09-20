import React from "react";
import {
  ChefHat,
  Pizza,
  Cake,
  Coffee,
  Drumstick,
  Soup,
  Apple,
  Sandwich,
} from "lucide-react";

const categories = [
  {
    name: "Haleem",
    icon: ChefHat,
  },
  {
    name: "Pizza",
    icon: Pizza,
  },
  {
    name: "Desserts",
    icon: Cake,
  },
  {
    name: "Beverages",
    icon: Coffee,
  },
  {
    name: "Non-Veg",
    icon: Drumstick,
  },
  {
    name: "Karachi Biryani",
    icon: Soup,
  },
  {
    name: "Healthy",
    icon: Apple,
  },
  {
    name: "Shawarma",
    icon: Sandwich,
  },
];

const CategoryCard = ({
  name,
  Icon,
}: {
  name: string;
  Icon: React.ElementType;
}) => {
  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all hover:scale-105 cursor-pointer">
      <div className="bg-brand-100 p-4 rounded-full mb-3">
        <Icon size={28} className="text-brand-600" />
      </div>
      <h3 className="text-gray-800 font-medium">{name}</h3>
    </div>
  );
};

const CategoriesGrid = () => {
  return (
    <section id="categories" className="py-16 bg-gray-50">
      <div className="container-custom">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
          Main Categories
        </h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-12">
          Explore a variety of homemade food categories from local home chefs
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category) => (
            <CategoryCard
              key={category.name}
              name={category.name}
              Icon={category.icon}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesGrid;
