import { completeOrder, getOrderBids } from "@/apis/customer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CompleteOrderPayload } from "@/types/customer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Copy, Send } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const OrderBiddingChat = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [newMessage, setNewMessage] = useState("");
  const [note, setNote] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [chefId, setChefId] = useState("");

  const orderId = searchParams.get("orderId");
  const email = searchParams.get("email");
  const role = searchParams.get("role") || "";
  const isPost = searchParams.get("is_post") === "true";

  const storedUser = localStorage.getItem("authUser");
  const localStorage_role = storedUser ? JSON.parse(storedUser).role : null;

  const { data, isPending, isSuccess, isError, error, refetch } = useQuery({
    queryKey: ["bids", orderId, email],
    queryFn: () => getOrderBids(orderId!, email!, role),
    enabled: !!orderId && !!email,
  });

  const mutation = useMutation({
    mutationFn: (payload: CompleteOrderPayload) => completeOrder(payload),
    onSuccess: (data) => {
      console.log("Completed order response:", data);
    },
    onError: (error: any) => {
      console.error(
        error instanceof Error ? error.message : "Failed to complete order"
      );
    },
  });

  const copyToClipboard = (email: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(email)
        .then(() => toast.success("Id copied to clipboard"))
        .catch((err) => {
          toast.error("Failed to copy Id");
          console.error("Failed to copy: ", err);
        });
    } else {
      // fallback for insecure context or unsupported browsers
      const textArea = document.createElement("textarea");
      textArea.value = email;
      // Avoid scrolling to bottom
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        toast.success("Id copied to clipboard");
      } catch (err) {
        toast.error("Failed to copy Id");
        console.error("Failed to copy: ", err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      // Send message and also fetch updated messages
      await getOrderBids(orderId!, email!, role, newMessage);
      setNewMessage(""); // Clear input
      await refetch(); // Get updated conversation
    } catch (err) {
      toast.error("Failed to send message");
      console.error(err);
    }
  };

  const handleCloseDeal = () => {
    if (!amount.trim() || !chefId.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    mutation.mutate(
      {
        order_id: orderId,
        chef_id: chefId,
        email: email,
        budget: Number(amount),
      },
      {
        onSuccess: () => {
          toast.success("Deal closed successfully!");
          setIsModalOpen(false);
          navigate(-1);
        },
        onError: (error: any) => {
          toast.error("Failed to close deal");
          console.error(error);
        },
      }
    );
  };

  if (isPending) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500 border-opacity-50"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-red-500 bg-red-50 border border-red-200 rounded-md p-4">
        <p className="font-medium">Oops! Something went wrong.</p>
        <p className="text-sm">{(error as Error)?.message}</p>
      </div>
    );
  }

  if (isSuccess && data?.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No bids found for this order.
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
          onClick={() => navigate(`/orders?email=${email}&is_post=${isPost}`)}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-medium text-center flex-1">
          Order Bidding
        </h1>
        <div className="w-10"></div>
      </header>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {data?.conversations?.map((msg, index) => (
          <div
            key={msg.sender_id || index}
            className={`flex flex-col ${
              msg.sender_role === role ? "items-end" : "items-start"
            }`}
          >
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              {msg.sender_id}
              <button
                onClick={() => copyToClipboard(msg.sender_id)}
                className="hover:text-brand-500 transition-colors"
              >
                <Copy size={12} />
              </button>
            </div>
            <div
              className={`rounded-lg px-4 py-2 max-w-[75%] break-words ${
                msg.sender_role === role
                  ? "bg-brand-500 text-white"
                  : "bg-muted text-foreground"
              }`}
            >
              {msg.message}
            </div>
            <span className="text-xs text-muted-foreground mt-1">
              {new Date(msg.created_at).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      {/* Note Section */}
      <div className="px-4 py-3 border-t">
        <div className="bg-brand-50 rounded-lg p-3">
          <label
            htmlFor="note"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Note: Customers and chefs should clearly discuss all important
            details, including budget, item quantity, quality expectations,
            delivery timeline, and any shipping or extra charges. <br />
            Ensure that the total cost is calculated and confirmed by both
            parties before finalizing the deal to prevent confusion or disputes.
          </label>
          {/* <Textarea
            disabled={true}
            id="note"
            placeholder="Add any special instructions or notes..."
            className="min-h-[60px] w-full bg-white"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          /> */}
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-t bg-white flex items-center gap-2">
        {localStorage_role === "customer" && (
          <Button
            onClick={() => setIsModalOpen(true)}
            variant="outline"
            className="text-brand-500 border-brand-500 hover:bg-brand-50"
          >
            Close Deal
          </Button>
        )}

        <div className="flex-1">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
          />
        </div>
        <Button
          onClick={handleSendMessage}
          className="bg-brand-500 hover:bg-brand-600"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Close Deal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label htmlFor="amount" className="block text-sm font-medium">
                Final Amount in PKR (required)
              </label>
              <Input
                required={true}
                id="amount"
                placeholder="e.g. 30.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="chefId" className="block text-sm font-medium">
                Chef's ID (required)
              </label>
              <Input
                required={true}
                id="chefId"
                placeholder="e.g. chef.ali@example.com"
                value={chefId}
                onChange={(e) => setChefId(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCloseDeal}
                className="bg-brand-500 hover:bg-brand-600"
              >
                Submit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderBiddingChat;
