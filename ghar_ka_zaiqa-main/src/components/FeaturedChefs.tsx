import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";

const chefs = [
  {
    id: 1,
    name: "Priya Sharma",
    specialty: "North Indian, Punjabi",
    image:
      "https://images.unsplash.com/photo-1592498546551-225b7752189c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1160&q=80",
    rating: 4.9,
    reviews: 124,
  },
  {
    id: 2,
    name: "Rahul Patel",
    specialty: "Gujarati, South Indian",
    image:
      "https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1160&q=80",
    rating: 4.7,
    reviews: 98,
  },
  {
    id: 3,
    name: "Meera Krishnan",
    specialty: "South Indian, Kerala",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1160&q=80",
    rating: 4.8,
    reviews: 112,
  },
  {
    id: 4,
    name: "Arjun Kapoor",
    specialty: "Desserts, Cakes",
    image:
      "https://images.unsplash.com/photo-1581299894007-aaa50297cf16?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1160&q=80",
    rating: 4.6,
    reviews: 87,
  },
];

const ChefCard = ({ chef }: { chef: (typeof chefs)[0] }) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48">
        <img
          src={chef.image}
          alt={chef.name}
          className="w-full h-full object-cover"
        />
      </div>
      <CardContent className="p-5">
        <div className="flex items-center mb-2">
          <div className="flex items-center text-amber-500 mr-2">
            <Star className="fill-amber-500 stroke-amber-500 h-4 w-4" />
            <span className="ml-1 text-sm font-medium">{chef.rating}</span>
          </div>
          <span className="text-gray-500 text-sm">
            ({chef.reviews} reviews)
          </span>
        </div>
        <h3 className="font-bold text-lg mb-1">{chef.name}</h3>
        <p className="text-gray-600 text-sm mb-4">{chef.specialty}</p>
        <Button
          variant="outline"
          className="w-full border-brand-500 text-brand-500 hover:bg-brand-50"
        >
          View Profile
        </Button>
      </CardContent>
    </Card>
  );
};

const FeaturedChefs = () => {
  // In a real implementation, you'd use a carousel library like Embla Carousel
  return (
    <section id="featured-chefs" className="py-16">
      <div className="container-custom">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Featured Chefs
            </h2>
            <p className="text-gray-600">
              Discover talented home chefs in your area
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {chefs.map((chef) => (
            <ChefCard key={chef.id} chef={chef} />
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <Button
            variant="outline"
            className="border-brand-500 text-brand-500 hover:bg-brand-50"
          >
            View All Chefs
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedChefs;
