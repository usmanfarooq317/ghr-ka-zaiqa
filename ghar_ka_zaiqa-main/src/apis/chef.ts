import {
  CustomerLoginRequest,
  CustomerLoginResponse,
  ValidationErrorResponse,
} from "@/types/customer";
import { ChefSignupPayload, ChefResponse, ChefOrder } from "../types/chef";
const BASE_URL = import.meta.env.VITE_BASE_URL;

export const chefLogin = async (
  payload: CustomerLoginRequest
): Promise<CustomerLoginResponse> => {
  const response = await fetch(`${BASE_URL}/chef/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 422) {
      const errorData: ValidationErrorResponse = await response.json();
      throw errorData;
    }
    throw new Error("Login failed");
  }

  return response.json();
};

export const chefSignup = async (
  payload: ChefSignupPayload
): Promise<ChefResponse> => {
  const response = await fetch(`${BASE_URL}/chef/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.detail?.[0]?.msg || "Signup failed");
  }

  return response.json();
};

export const getChefAvailableOrders = async (
  email: string,
  isPost: boolean
): Promise<ChefOrder[]> => {
  try {
    const url = `${BASE_URL}/customer/post?email=${encodeURIComponent(
      email
    )}&is_post=${isPost}`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    });

    if (!res.ok) {
      throw new Error(
        `Failed to fetch available orders: ${res.status} ${res.statusText}`
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await res.text();
      throw new Error(`Expected JSON but got: ${text.slice(0, 100)}`);
    }

    return await res.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Error fetching available orders: ${error.message}`);
    }
    throw new Error("Unknown error fetching available orders");
  }
};
