import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Send, User, MapPin, DollarSign } from "lucide-react";
import { getUser } from "@/lib/session";
import { sendMessage, markChatAsRead } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { useSocket } from "./useSocket";

export default function ChatWindow({
  chat,
  onBack,
  onChatUpdate,
  onNewMessage,
}) {
  const [currentChat, setCurrentChat] = useState(chat);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const user = getUser();
  const { push } = useToast();

  const { socket, isConnected } = useSocket();

  const otherParticipant = currentChat.participants.find(
    (p) => p._id !== user.id
  );

  // Update currentChat when chat prop changes
  useEffect(() => {
    setCurrentChat(chat);
  }, [chat]);

  useEffect(() => {
    if (socket && currentChat) {
      // Join the chat room
      socket.emit("join_chat", currentChat._id);

      // Mark chat as read when opened
      markChatAsRead(currentChat._id).catch(console.error);

      // Listen for new messages
      socket.on("message_received", (data) => {
        if (data.chatId === currentChat._id) {
          // Update the current chat with new message
          setCurrentChat((prevChat) => ({
            ...prevChat,
            messages: [...prevChat.messages, data.message],
          }));

          // Notify parent component about new message
          if (onNewMessage) {
            onNewMessage(currentChat._id);
          }

          onChatUpdate();
        }
      });

      // Listen for typing indicators
      socket.on("user_typing", (data) => {
        if (data.chatId === currentChat._id && data.userId !== user.id) {
          setTypingUsers((prev) => new Set(prev).add(data.username));
        }
      });

      socket.on("user_stopped_typing", (data) => {
        if (data.chatId === currentChat._id) {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(data.username);
            return newSet;
          });
        }
      });

      return () => {
        socket.emit("leave_chat", currentChat._id);
        socket.off("message_received");
        socket.off("user_typing");
        socket.off("user_stopped_typing");
      };
    }
  }, [socket, currentChat, user.id, onChatUpdate, onNewMessage]);

  useEffect(() => {
    scrollToBottom();
  }, [currentChat.messages]);

  // Mark chat as read when component mounts
  useEffect(() => {
    if (currentChat && currentChat._id) {
      markChatAsRead(currentChat._id).catch(console.error);
    }
  }, [currentChat]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSendMessage() {
    if (!message.trim() || sending) return;

    const messageContent = message.trim();
    setSending(true);

    try {
      const newMessage = await sendMessage(currentChat._id, messageContent);

      // Create a temporary message object for immediate display
      const tempMessage = {
        _id: Date.now().toString(), // Temporary ID
        content: messageContent,
        sender: user.id,
        timestamp: new Date(),
      };

      // Update the chat immediately with the new message
      setCurrentChat((prevChat) => ({
        ...prevChat,
        messages: [...prevChat.messages, tempMessage],
      }));

      setMessage("");

      // Emit socket event for real-time updates
      if (socket) {
        socket.emit("new_message", {
          chatId: currentChat._id,
          message: tempMessage,
        });
      }

      // Refresh chat data from server
      onChatUpdate();
    } catch (err) {
      push("Failed to send message", "error");
    } finally {
      setSending(false);
    }
  }

  function handleTyping() {
    if (socket) {
      socket.emit("typing_start", currentChat._id);

      // Stop typing indicator after 1 second of no input
      setTimeout(() => {
        if (socket) {
          socket.emit("typing_stop", currentChat._id);
        }
      }, 1000);
    }
  }

  function handleKeyPress(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={onBack}
            variant="outline"
            size="sm"
            className="border-black text-black hover:bg-black hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Chats
          </Button>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-black">
              Chat with {otherParticipant?.name || otherParticipant?.username}
            </h2>
            <p className="text-sm text-gray-500">
              Re: {currentChat.vehiclePost?.title}
            </p>
          </div>
          <div className="w-20"></div> {/* Spacer for centering */}
        </div>

        {/* Vehicle Info Card */}
        <Card className="mb-6 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {currentChat.vehiclePost?.images &&
              currentChat.vehiclePost.images.length > 0 ? (
                <img
                  src={currentChat.vehiclePost.images[0]}
                  alt={currentChat.vehiclePost.title}
                  className="w-16 h-16 object-cover rounded-lg"
                />
              ) : (
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400 text-xs">No Image</span>
                </div>
              )}

              <div className="flex-1">
                <h3 className="font-semibold text-black">
                  {currentChat.vehiclePost?.title}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{currentChat.vehiclePost?.location}</span>
                  </div>
                  {currentChat.vehiclePost?.price && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      <span>
                        Rs. {currentChat.vehiclePost.price.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Messages */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4 h-96 overflow-y-auto">
          {currentChat.messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentChat.messages.map((msg, index) => {
                const isOwnMessage = msg.sender === user.id;
                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${
                      isOwnMessage ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                        isOwnMessage
                          ? "bg-black text-white"
                          : "bg-white text-black border border-gray-200"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isOwnMessage ? "text-gray-300" : "text-gray-500"
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {typingUsers.size > 0 && (
                <div className="flex justify-start">
                  <div className="bg-white text-black border border-gray-200 px-3 py-2 rounded-lg">
                    <p className="text-sm text-gray-500 italic">
                      {Array.from(typingUsers).join(", ")} typing...
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onInput={handleTyping}
            placeholder="Type your message..."
            className="flex-1 border-black rounded-none"
            disabled={sending}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || sending}
            className="bg-black text-white hover:bg-gray-800 rounded-none px-6"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {/* Connection Status */}
        <div className="text-center mt-4">
          <p
            className={`text-sm ${
              isConnected ? "text-green-600" : "text-red-600"
            }`}
          >
            {isConnected ? "Connected" : "Disconnected"}
          </p>
        </div>
      </div>
    </div>
  );
}
