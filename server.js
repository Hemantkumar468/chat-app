import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

export const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log("Connection made.");

    // 1. Join Room: User ko specific room mein add karna
    socket.on("join", (data) => {
        const { username, room } = data;
        socket.join(room);

        // Naye user ko Welcome message (sirf use dikhega)
        socket.emit("message", {
            text: `Welcome to the room, ${username}!`
        });

        // Baaki logon ko batana ki koi aaya hai (us user ko chhod kar)
        socket.to(room).emit("message", {
            text: `${username} has joined the chat.`
        });
    });

    // 2. Send Message: Room ke sabhi members ko message bhejna
    socket.on("sendMessage", (data) => {
        const { room, username, message } = data;

        // io.to(room) se sender samet sabhi ko message jayega
        io.to(room).emit("message", {
            username: username,
            text: message,
            time: new Date().toLocaleTimeString()
        });
    });

    socket.on("disconnect", () => {
        console.log("Connection disconnected.");
    });
});
