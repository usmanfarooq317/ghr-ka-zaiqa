// types/chef.ts
export interface ChefSignupPayload {
  email: string;
  role: "chef";
  password: string;
  name: string;
  phone: string;
  address: string;
}

export interface ChefResponse {
  email: string;
  role: "chef";
  id: string;
  name: string;
  phone: string;
  address: string;
}

export interface ChefOrder {
  food_name: string;
  category: string;
  quantity: number;
  budget: number;
  description: string;
  delivery_time: string;
  delivery_address: string;
  id: string;
  customer_id: string;
  status: "posted";
  created_at: string;
}
