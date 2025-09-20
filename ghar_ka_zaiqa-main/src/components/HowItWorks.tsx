
import React from 'react';
import { Pen, ChefHat, ThumbsUp, UtensilsCrossed } from 'lucide-react';

const steps = [
  {
    icon: Pen,
    title: "Post Your Order",
    description: "Share your custom food requirements and preferences."
  },
  {
    icon: ChefHat,
    title: "Chefs Bid",
    description: "Local chefs propose their best offers for your order."
  },
  {
    icon: ThumbsUp,
    title: "Choose Chef",
    description: "Review proposals and select the perfect chef for your needs."
  },
  {
    icon: UtensilsCrossed,
    title: "Enjoy Meal",
    description: "Receive your delicious, homemade food as specified."
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-16 bg-gray-50">
      <div className="container-custom">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">How It Works</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-12">
          Get delicious homemade food in just a few simple steps
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.title} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center mr-4">
                  <step.icon size={24} className="text-brand-600" />
                </div>
                <span className="text-3xl font-bold text-brand-500">{index + 1}</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
