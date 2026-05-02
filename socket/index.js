import http from "http";
import dotenv from "dotenv";
dotenv.config();

import { Server } from "socket.io";
import { v4 as uuid } from "uuid";

const PORT = process.env.PORT || 5000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Server running...");
});

const io = new Server(server, {
  cors: { origin: "*" },
});

const waiting = [];
const activePairs = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("start", () => {
    // prevent duplicate queue entry
    if (waiting.includes(socket.id)) return;

    if (waiting.length > 0) {
      const partnerId = waiting.shift();
      const roomId = uuid();

      // store pairs
      activePairs.set(socket.id, partnerId);
      activePairs.set(partnerId, socket.id);

      // join room
      socket.join(roomId);
      io.to(partnerId).socketsJoin(roomId);

      // notify both users
      socket.emit("matched", { roomId });
      io.to(partnerId).emit("matched", { roomId });

    } else {
      waiting.push(socket.id);
      socket.emit("waiting");
    }
  });

  //  Handle disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    // remove from waiting
    const index = waiting.indexOf(socket.id);
    if (index !== -1) waiting.splice(index, 1);

    // notify partner
    const partnerId = activePairs.get(socket.id);
    if (partnerId) {
      io.to(partnerId).emit("partner-disconnected");

      activePairs.delete(partnerId);
      activePairs.delete(socket.id);
    }
  });

  socket.on("next",()=>{
    handleLeave(socket.id)
  })

  socket.on("disconnect",()=>handleLeave(socket.id) );

  function handleLeave(id){
   const index= waiting.indexOf(id);
   if (index !== -1) {
     waiting.splice(index, 1)};
      const partner = activePairs.get(id);
      if(partner){
        io.to(partner).emit("partner-disconnected");
        activePairs.delete(partner);
        activePairs.delete(id);
      }
   }
 });

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});