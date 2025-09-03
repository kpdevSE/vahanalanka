import dotenv from "dotenv";
dotenv.config();

import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { connectToDatabase } from "./config/db.js";
import { verifyToken } from "./middlewares/auth.js";

const port = process.env.PORT || 5000;

async function start() {
  try {
    await connectToDatabase();
    const server = http.createServer(app);
    
    // Socket.IO setup
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
      },
    });

    // Socket.IO middleware for authentication
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization;
        if (!token) {
          return next(new Error("Authentication error"));
        }
        
        const payload = verifyToken(token);
        socket.userId = payload.id;
        socket.username = payload.username;
        next();
      } catch (error) {
        next(new Error("Authentication error"));
      }
    });

    // Socket.IO connection handling
    io.on("connection", (socket) => {
      console.log(`User connected: ${socket.username} (${socket.userId})`);
      
      // Join user to their personal room
      socket.join(`user_${socket.userId}`);

      // Handle joining specific chat rooms
      socket.on("join_chat", (chatId) => {
        socket.join(`chat_${chatId}`);
        console.log(`User ${socket.username} joined chat ${chatId}`);
      });

      // Handle leaving chat rooms
      socket.on("leave_chat", (chatId) => {
        socket.leave(`chat_${chatId}`);
        console.log(`User ${socket.username} left chat ${chatId}`);
      });

      // Handle new messages
      socket.on("new_message", (data) => {
        // Broadcast to all users in the chat room
        socket.to(`chat_${data.chatId}`).emit("message_received", {
          chatId: data.chatId,
          message: data.message,
          sender: {
            id: socket.userId,
            username: socket.username,
          },
        });
      });

      // Handle typing indicators
      socket.on("typing_start", (chatId) => {
        socket.to(`chat_${chatId}`).emit("user_typing", {
          chatId,
          userId: socket.userId,
          username: socket.username,
        });
      });

      socket.on("typing_stop", (chatId) => {
        socket.to(`chat_${chatId}`).emit("user_stopped_typing", {
          chatId,
          userId: socket.userId,
        });
      });

      socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.username} (${socket.userId})`);
      });
    });

    // Make io available to routes
    app.set("io", io);

    server.listen(port, () => {
      console.log(`API listening on port ${port}`);
      console.log(`Socket.IO server ready`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();
