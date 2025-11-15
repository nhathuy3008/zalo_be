require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require("path");
// Routes
const accountRoutes = require('./routes/accountRoutes');
const roomRoutes = require('./routes/roomRoutes');
const messageRoutes = require('./routes/messageRoutes');

// Socket setup
const setupSocket = require('./socket');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;

// ✅ CORS
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ Body parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ✅ Static uploads phải đặt TRƯỚC routes API!!!
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Add io to req BEFORE routes (important for real-time)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
setupSocket(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

// ✅ API routes
app.use("/api/accounts", accountRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);

// ✅ 404 (đặt cuối)
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// ✅ error handler
app.use((err, req, res, next) => {
  console.error("🔥 Server error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ✅ DB Connect
// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => {
//     console.log("✅ Kết nối MongoDB thành công");
//     server.listen(PORT, () => {
//       console.log(`🚀 Server + Socket.IO running on http://localhost:${PORT}`);
//     });
//   })
//   .catch(err => {
//     console.error("❌ Kết nối MongoDB thất bại:", err);
//   });
    mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('✅ Connected to MongoDB');

    // 👇 FIX: Dùng server.listen thay vì app.listen
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
    });
}).catch(err => {
    console.error('❌ MongoDB connection error:', err);
});
