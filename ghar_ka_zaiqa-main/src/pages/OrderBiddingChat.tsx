import { Link, MessageCircle } from "lucide-react";
import React from "react";
import { Button } from "react-day-picker";

function OrderBiddingChat() {
  return (
    <Link to="/chat">
      <Button className="bg-brand-500 hover:bg-brand-600 inline-flex items-center gap-2">
        <MessageCircle size={18} />
        Open Bidding Chat
      </Button>
    </Link>
  );
}

export default OrderBiddingChat;
