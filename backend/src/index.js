import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]); // Force Google DNS for MongoDB Atlas SRV resolution

import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { createServer } from "http";
import setupSocket from "./utils/socket.js";
import { app } from "./app.js";

dotenv.config({ path: "./.env" });


const server = createServer(app);
setupSocket(server);

connectDB()
  .then(() => {
    const PORT = process.env.PORT || 4000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
  })
  .catch((error) => {
    console.log("Error connecting to mongoDB at src/index.js", error);
  });
