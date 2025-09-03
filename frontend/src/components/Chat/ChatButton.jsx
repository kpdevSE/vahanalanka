import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUser } from "@/lib/session";
import { createOrGetChat } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function ChatButton({ vehicle, className = "" }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { push } = useToast();
  const user = getUser();

  async function handleStartChat() {
    if (!user) {
      push("Please log in to start a chat", "error");
      return;
    }

    if (user.id === vehicle.postedBy) {
      push("You cannot chat with yourself", "error");
      return;
    }

    setLoading(true);
    try {
      await createOrGetChat(vehicle._id, vehicle.postedBy);
      push("Chat started! Redirecting to chat...", "success");
      setTimeout(() => navigate("/chat"), 1000);
    } catch (err) {
      console.error("Failed to start chat:", err);
      push("Failed to start chat", "error");
    } finally {
      setLoading(false);
    }
  }

  if (!user || user.id === vehicle.postedBy) {
    return null;
  }

  return (
    <Button
      onClick={handleStartChat}
      disabled={loading}
      variant="outline"
      size="sm"
      className={`border-black text-black hover:bg-black hover:text-white rounded-none ${className}`}
    >
      <MessageCircle className="w-4 h-4 mr-2" />
      {loading ? "Starting..." : "Chat"}
    </Button>
  );
}
