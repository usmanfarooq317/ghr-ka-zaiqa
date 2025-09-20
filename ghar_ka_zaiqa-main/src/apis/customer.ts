import {
  CompleteOrderPayload,
  CompleteOrderResponse,
  CustomerLoginRequest,
  CustomerLoginResponse,
  CustomerOrder,
  CustomerSignupRequest,
  OrderBid,
  OrderPayload,
  OrderResponse,
  ValidationErrorResponse,
} from "@/types/customer";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export const customerSignup = async (data: CustomerSignupRequest) => {
  const response = await fetch(`${BASE_URL}/customer/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to sign up");
  }

  return response.json();
};

export const customerLogin = async (
  payload: CustomerLoginRequest
): Promise<CustomerLoginResponse> => {
  const response = await fetch(`${BASE_URL}/customer/login`, {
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

export const createOrder = async (
  data: OrderPayload
): Promise<OrderResponse> => {
  const res = await fetch(`${BASE_URL}/customer/post`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to create order");
  }

  return res.json();
};

export const getCustomerOrders = async (
  email: string,
  isPost: boolean
): Promise<CustomerOrder[]> => {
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
        `Failed to fetch orders: ${res.status} ${res.statusText}`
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
      throw new Error(`Error fetching customer orders: ${error.message}`);
    }
    throw new Error("Unknown error fetching customer orders");
  }
};

export const getOrderBids = async (
  orderId: string,
  email: string,
  sender_role?: string,
  message?: string
): Promise<OrderBid[]> => {
  const params = new URLSearchParams({
    email,
    sender_role: sender_role || "",
  });

  if (message) {
    params.append("message", message);
  }

  const res = await fetch(
    `${BASE_URL}/customer/order/${orderId}/bids?${params.toString()}`,
    {
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    }
  );

  if (!res.ok) {
    throw new Error(
      `Failed to fetch order bids: ${res.status} ${res.statusText}`
    );
  }

  return await res.json();
};

// export const completeOrder = async (chefId: string, email: string) => {
//   const url = `${BASE_URL}/customer/post/${chefId}/complete?email=${encodeURIComponent(
//     email
//   )}`;

//   const res = await fetch(url, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Accept: "application/json",
//     },
//     body: JSON.stringify({}), // empty body
//   });

//   if (!res.ok) {
//     const errorBody = await res.json().catch(() => null);
//     throw new Error(
//       errorBody?.detail ||
//         `Failed to complete order: ${res.status} ${res.statusText}`
//     );
//   }

//   return res.json();
// };

export const completeOrder = async (payload: CompleteOrderPayload) => {
  const url = `${BASE_URL}/customer/post/complete`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(
      errorBody?.detail?.[0]?.msg ||
        `Failed to complete order: ${res.status} ${res.statusText}`
    );
  }

  return res.json();
};
