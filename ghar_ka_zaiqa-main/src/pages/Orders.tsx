import { getChefAvailableOrders } from "@/apis/chef";
import { getCustomerOrders } from "@/apis/customer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CustomerOrder } from "@/types/customer";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const Orders = () => {
  const [searchParams] = useSearchParams();
  const storedUser = JSON.parse(localStorage.getItem("authUser") || "{}");

  const email = storedUser.email || null;
  const role = storedUser.role || null;
  const isPost = searchParams.get("is_post");
  const navigate = useNavigate();

  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRowClick = (order: CustomerOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const { data, isLoading, error } = useQuery({
    queryKey: [
      role === "customer" ? "customerOrders" : "chefAvailableOrders",
      email,
      isPost === "true" ? "true" : "false",
    ],
    queryFn: () => {
      if (!email) throw new Error("Email is required");
      if (role === "customer")
        return getCustomerOrders(email, isPost === "true");
      if (role === "chef")
        return getChefAvailableOrders(email, isPost === "true");
      throw new Error("Unsupported role");
    },
    enabled: !!email && (role === "customer" || role === "chef"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500 border-opacity-50"></div>
      </div>
    );
  }

  if (error) {
    let detailMessage = (error as any)?.response?.data?.detail;
    return (
      <div className="text-center text-red-500 bg-red-50 border border-red-200 rounded-md p-4">
        <p className="font-medium">Oops! Something went wrong.</p>
        <p className="text-sm">{detailMessage || (error as Error)?.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b z-10 px-4 py-3 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/")}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-medium text-center flex-1">
          {isPost === "true" ? "My Posts" : "My Orders"}
        </h1>
        <div className="w-10" /> {/* spacer to center title */}
      </header>

      {/* Orders Table */}
      <div className="flex-1 p-4 overflow-x-auto">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-bold">Order ID</TableHead>
              <TableHead className="font-bold">Food Name</TableHead>
              <TableHead className="font-bold">Budget</TableHead>
              <TableHead className="font-bold">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.map((order) => (
              <TableRow
                key={order.id}
                onClick={() => handleRowClick(order)}
                className="cursor-pointer hover:bg-muted"
              >
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.food_name || "—"}</TableCell>
                <TableCell>PKR {order.budget}</TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium
                      ${
                        order.status.toLowerCase() === "delivered"
                          ? "bg-green-100 text-green-800"
                          : order.status.toLowerCase() === "processing"
                          ? "bg-blue-100 text-blue-800"
                          : order.status.toLowerCase() === "confirmed"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {order.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Order Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-brand-100 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-600">Order ID</p>
                  <p className="font-medium truncate overflow-hidden text-ellipsis max-w-[200px]">
                    {selectedOrder.id}
                  </p>
                </div>

                <div className="bg-brand-100 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-600">Food</p>
                  <p className="font-medium">
                    {selectedOrder.food_name || "—"}
                  </p>
                </div>
                <div className="bg-brand-100 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-600">Quantity</p>
                  <p className="font-medium">{selectedOrder.quantity}</p>
                </div>
                <div className="bg-brand-100 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-600">Budget</p>
                  <p className="font-medium">PKR {selectedOrder.budget}</p>
                </div>
                <div className="bg-brand-100 p-3 rounded-lg col-span-2">
                  <p className="text-sm font-medium text-gray-600">
                    Delivery Address
                  </p>
                  <p className="font-medium">
                    {selectedOrder.delivery_address}
                  </p>
                </div>
                <div className="bg-brand-100 p-3 rounded-lg col-span-2">
                  <p className="text-sm font-medium text-gray-600">
                    Description
                  </p>
                  <p className="font-medium">
                    {selectedOrder.description || "—"}
                  </p>
                </div>
                <div className="bg-brand-100 p-3 rounded-lg col-span-2">
                  <p className="text-sm font-medium text-gray-600">
                    Delivery Time
                  </p>
                  <p className="font-medium">
                    {new Date(selectedOrder.delivery_time).toLocaleString()}
                  </p>
                </div>
              </div>
              {isPost === "true" && (
                <Button
                  size="lg"
                  className="bg-brand-500 hover:bg-brand-600 text-white"
                  onClick={() =>
                    navigate(
                      `/chat?orderId=${
                        selectedOrder.id
                      }&email=${email}&role=${role}&is_post=${
                        isPost === "true" ? "true" : "false"
                      }`
                    )
                  }
                >
                  Show Bidding
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Orders;
