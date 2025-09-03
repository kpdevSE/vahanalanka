import Chat from "../models/Chat.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";

export async function getUserChats(req, res) {
  try {
    const userId = req.user.id;

    const chats = await Chat.find({ participants: userId, isActive: true })
      .populate("participants", "username name")
      .populate("vehiclePost", "title images price location")
      .sort({ lastMessage: -1 });

    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch chats" });
  }
}

export async function getChatMessages(req, res) {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findOne({ _id: chatId, participants: userId })
      .populate("participants", "username name")
      .populate("vehiclePost", "title images price location");

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch chat messages" });
  }
}

export async function createOrGetChat(req, res) {
  try {
    const { vehicleId, otherUserId } = req.body;
    const currentUserId = req.user.id;

    // Validate vehicle exists
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    // Validate other user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      participants: { $all: [currentUserId, otherUserId] },
      vehiclePost: vehicleId,
      isActive: true,
    });

    if (!chat) {
      // Create new chat
      chat = await Chat.create({
        participants: [currentUserId, otherUserId],
        vehiclePost: vehicleId,
        messages: [],
      });
    }

    // Populate chat data
    await chat.populate("participants", "username name");
    await chat.populate("vehiclePost", "title images price location");

    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: "Failed to create chat" });
  }
}

export async function sendMessage(req, res) {
  try {
    const { chatId, content } = req.body;
    const senderId = req.user.id;

    const chat = await Chat.findOne({ _id: chatId, participants: senderId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const message = {
      sender: senderId,
      content: content.trim(),
      timestamp: new Date(),
    };

    chat.messages.push(message);
    chat.lastMessage = new Date();
    await chat.save();

    // Populate sender info for the new message
    await chat.populate("participants", "username name");
    await chat.populate("vehiclePost", "title images price location");

    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: "Failed to send message" });
  }
}

export async function markChatAsRead(req, res) {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findOne({ _id: chatId, participants: userId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Mark messages as read (you can add a read field to messages if needed)
    res.json({ message: "Chat marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Failed to mark chat as read" });
  }
}
