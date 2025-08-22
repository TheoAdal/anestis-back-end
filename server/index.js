const dotenv = require("dotenv");
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const app = express();
const connectDB = require("../DbConfig.js");

const Project = require("../models/Project");

//////////////////AWS//////////////////////
const s3 = require("../awsConfig.js");

const listBuckets = async () => {
  try {
    const data = await s3.listBuckets().promise();
    console.log(data);
  } catch (error) {
    console.error("Error listing buckets:", error);
  }
};

listBuckets();
//////////////////AWS//////////////////////


//Routes
const postProjectRoutes = require("../routes/PostProjectRoutes.js");
const getProjectRoutes = require("../routes/GetProjectRoutes.js");
const patchProjectRoutes = require("../routes/PatchProjectRoutes.js");

connectDB;
dotenv.config();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "DELETE", "UPDATE", "PUT", "PATCH"],
  })
);

// Routes and controllers
app.use("/postprojects", postProjectRoutes);
app.use("/getprojects", getProjectRoutes); 
app.use("/patchprojects", patchProjectRoutes);

// Static files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Test
app.get("/", (_req, res) => {
  res.send("<h1>Dont mind me, just checking in :)</h1>");
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
