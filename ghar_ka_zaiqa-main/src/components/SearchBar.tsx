
import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const categories = [
  "All Categories",
  "North Indian",
  "South Indian",
  "Punjabi",
  "Chinese",
  "Italian",
  "Desserts",
  "Beverages"
];

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Searching for:', searchQuery, 'in category:', category);
  };

  return (
    <section className="bg-white py-8 -mt-16 rounded-xl shadow-lg relative z-20 container-custom max-w-5xl">
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-stretch">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Search dishes or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 text-base"
          />
        </div>
        <div className="w-full md:w-64">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat.toLowerCase()}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="h-12 px-6 bg-brand-500 hover:bg-brand-600">
          <Search className="mr-2 h-5 w-5" /> Search
        </Button>
      </form>
    </section>
  );
};

export default SearchBar;
