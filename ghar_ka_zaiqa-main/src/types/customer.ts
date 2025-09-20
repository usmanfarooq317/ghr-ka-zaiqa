export interface CustomerSignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  address: string;
  role: "customer"; // Fixed role
}

// Request payload for customer signup
export interface CustomerSignupRequest {
  email: string;
  role: "customer";
  password: string;
  name: string;
  phone: string;
  address: string;
}

// Request payload for customer login
export interface CustomerLoginRequest {
  email: string;
  password: string;
}

// Successful customer login response
export interface CustomerLoginResponse {
  email: string;
  role: "customer";
  id: string;
  name: string;
  phone: string;
  address: string;
}

// Validation error detail type
export interface ValidationErrorDetail {
  loc: (string | number)[];
  msg: string;
  type: string;
}

// Validation error response
export interface ValidationErrorResponse {
  detail: ValidationErrorDetail[];
}

// src/types/customer.ts

export interface OrderPayload {
  order: {
    food_name: string;
    category: string;
    quantity: number;
    budget: number;
    description: string;
    delivery_time: string; // ISO string
    delivery_address: string;
  };
  email: string;
}

export interface OrderResponse {
  message: string;
  order_id?: string;
}

export interface CustomerOrder {
  food_name: string;
  category: string;
  quantity: number;
  budget: number;
  description: string;
  delivery_time: string;
  delivery_address: string;
  id: string;
  customer_id: string;
  status: string;
  created_at: string;
}

export interface OrderBid {
  order_id: string;
  amount: number;
  message: string;
  id: string;
  chef_id: string;
  status: string; // e.g., "pending"
  created_at: string; // ISO date string
}

export interface CompleteOrderResponse {
  id: string;
  order_request_id: string;
  customer_id: string;
  chef_id: string;
  bid_id: string;
  amount: number;
  admin_percentage: number;
  admin_amount: number;
  chef_amount: number;
  status: string; // e.g. "posted"
  payment_status: string; // e.g. "pending"
  payment_method: string; // e.g. "cod"
  created_at: string; // ISO date string
  delivery_time: string; // ISO date string
}

export interface CompleteOrderPayload {
  order_id: string;
  email: string;
  chef_id: string;
  budget: number;
}
