import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, ArrowLeft, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUser } from "@/lib/session";
import { getChats, createOrGetChat } from "@/lib/api";
import { useToast } from "@/components/Toast";
import ChatWindow from "./ChatWindow";

export default function Chat() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState(null);
  const [showChatList, setShowChatList] = useState(true);
  const [unreadChats, setUnreadChats] = useState(new Set());
  const navigate = useNavigate();
  const { push } = useToast();
  const user = getUser();

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user]);

  async function loadChats() {
    try {
      setLoading(true);
      const data = await getChats();
      setChats(data);

      // Calculate unread chats
      const unreadSet = new Set();
      data.forEach((chat) => {
        if (chat.messages && chat.messages.length > 0) {
          const lastMessage = chat.messages[chat.messages.length - 1];
          if (lastMessage.sender !== user.id && !lastMessage.read) {
            unreadSet.add(chat._id);
          }
        }
      });
      setUnreadChats(unreadSet);
    } catch (err) {
      console.error("Failed to load chats:", err);
      push("Failed to load chats", "error");
    } finally {
      setLoading(false);
    }
  }

  function openChat(chat) {
    setSelectedChat(chat);
    setShowChatList(false);

    // Mark this chat as read when opened
    if (unreadChats.has(chat._id)) {
      setUnreadChats((prev) => {
        const newSet = new Set(prev);
        newSet.delete(chat._id);
        return newSet;
      });
    }
  }

  function backToChatList() {
    setSelectedChat(null);
    setShowChatList(true);
  }

  // Function to handle new message notifications
  const handleNewMessage = (chatId) => {
    setUnreadChats((prev) => new Set(prev).add(chatId));
  };

  if (!user) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            Please log in
          </h2>
          <p className="text-gray-500 mb-4">
            You need to be logged in to access chats
          </p>
          <Button
            onClick={() => navigate("/")}
            className="bg-black text-white hover:bg-gray-800"
          >
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  if (!showChatList) {
    return (
      <ChatWindow
        chat={selectedChat}
        onBack={backToChatList}
        onChatUpdate={loadChats}
        onNewMessage={handleNewMessage}
      />
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-black">My Chats</h1>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="border-black text-black hover:bg-black hover:text-white"
          >
            Back to Home
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : chats.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 mb-2">
              No chats yet
            </h2>
            <p className="text-gray-500 mb-4">
              Start a conversation by viewing a vehicle and clicking "Contact
              Seller"
            </p>
            <Button
              onClick={() => navigate("/results")}
              className="bg-black text-white hover:bg-gray-800"
            >
              Browse Vehicles
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {chats.map((chat) => {
              const otherParticipant = chat.participants.find(
                (p) => p._id !== user.id
              );
              const lastMessage = chat.messages[chat.messages.length - 1];
              const isUnread = unreadChats.has(chat._id);
              const unreadCount = isUnread ? 1 : 0;

              return (
                <Card
                  key={chat._id}
                  className={`border transition-all cursor-pointer hover:shadow-md ${
                    isUnread ? "border-blue-300 bg-blue-50" : "border-gray-200"
                  }`}
                  onClick={() => openChat(chat)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-black">
                                {otherParticipant?.name ||
                                  otherParticipant?.username ||
                                  "Unknown User"}
                              </h3>
                              {isUnread && (
                                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">
                              Re: {chat.vehiclePost?.title || "Vehicle"}
                            </p>
                          </div>
                        </div>

                        {lastMessage && (
                          <div className="ml-13">
                            <p
                              className={`text-sm line-clamp-2 ${
                                isUnread
                                  ? "text-blue-900 font-medium"
                                  : "text-gray-600"
                              }`}
                            >
                              {lastMessage.sender === user.id ? "You: " : ""}
                              {lastMessage.content}
                            </p>
                            <p
                              className={`text-xs mt-1 ${
                                isUnread ? "text-blue-600" : "text-gray-400"
                              }`}
                            >
                              {new Date(
                                lastMessage.timestamp
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-400">
                          {new Date(chat.lastMessage).toLocaleDateString()}
                        </p>
                        {unreadCount > 0 && (
                          <div className="mt-2 bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                            {unreadCount}
                          </div>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 border-black text-black hover:bg-black hover:text-white rounded-none"
                          onClick={(e) => {
                            e.stopPropagation();
                            openChat(chat);
                          }}
                        >
                          Open Chat
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
