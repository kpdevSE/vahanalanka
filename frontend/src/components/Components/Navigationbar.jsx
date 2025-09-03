import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Search,
  User,
  Plus,
  Menu,
  Car,
  X,
  Settings,
  MessageCircle,
  Bell,
} from "lucide-react";
import AuthModals from "./AuthModals";
import { getUser, subscribe, refreshMe, doLogout } from "@/lib/session";
import { getChats } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function Header() {
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(getUser());
  const [unreadCount, setUnreadCount] = useState(0);
  const [chats, setChats] = useState([]);
  const navigate = useNavigate();
  const { push } = useToast();

  useEffect(() => {
    const unsub = subscribe(setUser);
    refreshMe();
    return () => unsub();
  }, []);

  // Load chats and calculate unread messages
  useEffect(() => {
    if (user) {
      loadChats();
      // Refresh chats every 30 seconds
      const interval = setInterval(loadChats, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  async function loadChats() {
    if (!user) return;

    try {
      const chatData = await getChats();
      setChats(chatData);

      // Calculate total unread messages
      let totalUnread = 0;
      chatData.forEach((chat) => {
        if (chat.messages && chat.messages.length > 0) {
          const lastMessage = chat.messages[chat.messages.length - 1];
          if (lastMessage.sender !== user.id && !lastMessage.read) {
            totalUnread++;
          }
        }
      });
      setUnreadCount(totalUnread);
    } catch (error) {
      console.error("Failed to load chats for notifications:", error);
    }
  }

  // Function to handle new message notifications
  const handleNewMessage = (chatId) => {
    // Update unread count when new message arrives
    setUnreadCount((prev) => prev + 1);
  };

  // Function to mark chat as read (called when navigating to chat)
  const markChatAsRead = (chatId) => {
    // Find the chat and mark it as read
    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat._id === chatId) {
          // Mark all messages as read
          const updatedMessages = chat.messages.map((msg) => ({
            ...msg,
            read: true,
          }));
          return { ...chat, messages: updatedMessages };
        }
        return chat;
      })
    );

    // Recalculate unread count
    loadChats();
  };

  const handleLogout = async () => {
    await doLogout();
    push("Logged out", "success");
    navigate("/"); // Navigate to home page after logout
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Header */}
        <div className="flex justify-between items-center h-20">
          {/* Logo Section */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-black flex items-center justify-center">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-3xl font-black text-black tracking-tight">
                VahanaLanka
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Vehicle Marketplace
              </p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-xl font-black text-black tracking-tight">
                VL
              </h1>
            </div>
          </Link>

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            <Button
              className="px-4 text-white"
              size="sm"
              onClick={() => navigate("/")}
            >
              Home
            </Button>
            {user ? (
              <>
                <Button
                  onClick={() => navigate("/post-ad")}
                  className="bg-black text-white hover:bg-gray-800 rounded-none"
                >
                  Post Ad
                </Button>
                <Button
                  onClick={() => navigate("/profile")}
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white rounded-none"
                >
                  Profile
                </Button>

                {/* Chat Button with Notification Badge */}
                <div className="relative">
                  <Button
                    onClick={() => {
                      // Mark all chats as read when navigating to chat page
                      chats.forEach((chat) => {
                        if (chat.messages && chat.messages.length > 0) {
                          const lastMessage =
                            chat.messages[chat.messages.length - 1];
                          if (
                            lastMessage.sender !== user.id &&
                            !lastMessage.read
                          ) {
                            markChatAsRead(chat._id);
                          }
                        }
                      });
                      navigate("/chat");
                    }}
                    variant="outline"
                    className="border-black text-black hover:bg-black hover:text-white rounded-none"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Chat
                    {unreadCount > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </div>

                {/* Notifications Button */}
                <div className="relative">
                  <Button
                    onClick={() => {
                      // Mark all chats as read when navigating to chat page
                      chats.forEach((chat) => {
                        if (chat.messages && chat.messages.length > 0) {
                          const lastMessage =
                            chat.messages[chat.messages.length - 1];
                          if (
                            lastMessage.sender !== user.id &&
                            !lastMessage.read
                          ) {
                            markChatAsRead(chat._id);
                          }
                        }
                      });
                      navigate("/chat");
                    }}
                    variant="outline"
                    className="border-black text-black hover:bg-black hover:text-white rounded-none"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </div>

                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white rounded-none"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setAuthOpen(true)}
                className="bg-black text-white hover:bg-gray-800 rounded-none"
              >
                Login
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="p-2"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-6 space-y-4">
              {/* Home Button */}
              <Button
                className="w-full justify-start text-left h-12"
                variant="ghost"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/");
                }}
              >
                <span className="text-lg">🏠 Home</span>
              </Button>

              {/* User Actions */}
              {user ? (
                <>
                  <Button
                    className="w-full justify-start text-left h-12"
                    variant="ghost"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate("/post-ad");
                    }}
                  >
                    <Plus className="w-5 h-5 mr-3" />
                    <span className="text-lg">Post Ad</span>
                  </Button>

                  <Button
                    className="w-full justify-start text-left h-12"
                    variant="ghost"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate("/profile");
                    }}
                  >
                    <Settings className="w-5 h-5 mr-3" />
                    <span className="text-lg">Profile</span>
                  </Button>

                  {/* Chat with Notification Badge */}
                  <Button
                    className="w-full justify-start text-left h-12 relative"
                    variant="ghost"
                    onClick={() => {
                      setMobileOpen(false);
                      // Mark all chats as read when navigating to chat page
                      chats.forEach((chat) => {
                        if (chat.messages && chat.messages.length > 0) {
                          const lastMessage =
                            chat.messages[chat.messages.length - 1];
                          if (
                            lastMessage.sender !== user.id &&
                            !lastMessage.read
                          ) {
                            markChatAsRead(chat._id);
                          }
                        }
                      });
                      navigate("/chat");
                    }}
                  >
                    <MessageCircle className="w-5 h-5 mr-3" />
                    <span className="text-lg">Chat</span>
                    {unreadCount > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Button>

                  {/* Notifications */}
                  <Button
                    className="w-full justify-start text-left h-12 relative"
                    variant="ghost"
                    onClick={() => {
                      setMobileOpen(false);
                      // Mark all chats as read when navigating to chat page
                      chats.forEach((chat) => {
                        if (chat.messages && chat.messages.length > 0) {
                          const lastMessage =
                            chat.messages[chat.messages.length - 1];
                          if (
                            lastMessage.sender !== user.id &&
                            !lastMessage.read
                          ) {
                            markChatAsRead(chat._id);
                          }
                        }
                      });
                      navigate("/chat");
                    }}
                  >
                    <Bell className="w-5 h-5 mr-3" />
                    <span className="text-lg">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Button>

                  {/* Logout */}
                  <Button
                    className="w-full justify-start text-left h-12 text-red-600 hover:text-red-700 hover:bg-red-50"
                    variant="ghost"
                    onClick={async () => {
                      setMobileOpen(false);
                      await handleLogout();
                    }}
                  >
                    <User className="w-5 h-5 mr-3" />
                    <span className="text-lg">Logout</span>
                  </Button>
                </>
              ) : (
                <Button
                  className="w-full justify-start text-left h-12 bg-black text-white hover:bg-gray-800"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthOpen(true);
                  }}
                >
                  <User className="w-5 h-5 mr-3" />
                  <span className="text-lg">Login</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      <AuthModals open={authOpen} onOpenChange={setAuthOpen} mode="login" />
    </header>
  );
}
