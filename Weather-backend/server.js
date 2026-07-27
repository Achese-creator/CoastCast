require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./database/db");
const weatherRoutes = require("./routes/weather");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/weather", weatherRoutes);

app.get("/", (req, res) => {
  res.send("Weather Backend is Running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});