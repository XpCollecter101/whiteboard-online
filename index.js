const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const SECRET = "supersecret"; // use env var in production

// Dummy user
const user = {
  username: "admin",
  passwordHash: bcrypt.hashSync("password", 10),
};

let sharedText = ""; // This will store the current shared text

app.use(express.json());
app.use(express.static("public"));

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (
    username !== user.username ||
    !bcrypt.compareSync(password, user.passwordHash)
  ) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });
  res.json({ token });
});

// Socket.IO for real-time text sync
io.on("connection", (socket) => {
  socket.emit("init", sharedText); // send current text

  socket.on("update", (newText) => {
    sharedText = newText;
    socket.broadcast.emit("update", newText);
  });
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
