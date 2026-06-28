const express    = require("express");
const cors       = require("cors");
const http       = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const authRoutes         = require("./routes/auth");
const projectRoutes      = require("./routes/projects");
const taskRoutes         = require("./routes/tasks");
const commentRoutes      = require("./routes/comments");
const notificationRoutes = require("./routes/notifications");

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:5173", methods: ["GET","POST"] }
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());

// Attach io to every request so routes can emit
app.use((req, _, next) => { req.io = io; next(); });

app.use("/api/auth",          authRoutes);
app.use("/api/projects",      projectRoutes);
app.use("/api/tasks",         taskRoutes);
app.use("/api/comments",      commentRoutes);
app.use("/api/notifications", notificationRoutes);
app.get("/api/health", (_, res) => res.json({ status: "ok" }));

// WebSocket — join project rooms
io.on("connection", (socket) => {
  socket.on("join_project", (projectId) => socket.join(`project_${projectId}`));
  socket.on("leave_project", (projectId) => socket.leave(`project_${projectId}`));
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
