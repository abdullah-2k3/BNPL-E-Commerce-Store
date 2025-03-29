import { Socket, Server } from "socket.io";
import http from "http";
import { app } from "./app.js";
import { config } from "dotenv";
import { connect } from "./utils/db.js";

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:8000",
    methods: ["GET", "POST", "DELETE", "PUT"],
  },
});

config({
  path: "./config.env",
});

io.on("connection", (socket) => {
  console.log("USER CONNECTED:", socket.id);

  // socket.on("do", () => {
  //   console.log("DO");
  // });
});

server.listen(8000, () => {
  console.log("Server is running on port 8000");
  // console.log(process.env.MONGO_URI)
});

connect();
// Task app
