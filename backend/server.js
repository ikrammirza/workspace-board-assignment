const express = require("express");
const cors = require("cors");
require("dotenv").config();
console.log(process.env.MONGO_URI);
const connectDB = require("./src/db");
const memberRoutes = require("./src/routes/members.routes");
const taskRoutes = require("./src/routes/tasks.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/members", memberRoutes);
app.use("/api/tasks", taskRoutes);

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("DB error:", err.message);
    process.exit(1);
  });
