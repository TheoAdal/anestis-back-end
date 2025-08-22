// routes/GetProjectRoutes.js
const express = require("express");
const router = express.Router();
const { gfs } = require("../GridFsConfig");
const Project = require("../models/Project");

// Route to download a file
router.get("/file/:filename", (req, res) => {
  gfs.files.findOne({ filename: req.params.filename }, (err, file) => {
    if (!file || file.length === 0) {
      return res.status(404).send("No file exists");
    }

    // Check if it's an image
    if (file.contentType === "image/jpeg" || file.contentType === "image/png") {
      const readStream = gfs.createReadStream(file.filename);
      readStream.pipe(res);
    } else {
      res.status(404).send("Not an image");
    }
  });
});

// Route to get a specific project by ID
router.get("/get/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).send("No Project With This Id");
    }
    res.send(project);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Route to get a specific project by name
router.get("/getspecific/:name", async (req, res) => {
  try {
    const name = req.params.name;
    const project = await Project.findOne({ name });
    if (!project) {
      return res.status(404).send("No Project With This Name");
    }
    res.send(project);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Route to get all projects
router.get("/getall", async (req, res) => {
  try {
    // Fetch all projects from the database
    const projects = await Project.find().select("_id name category images title location");

    // Check if no projects are found
    if (projects.length === 0) {
      return res.status(404).send("No Project Found");
    }

    // Send the found projects
    res.send(projects);
  } catch (err) {
    console.error("Error fetching all projects:", err); 
    res.status(500).send("Internal Server Error");
  }
});

// Route to get all the projects based on their category (hotels, houses, etc....)
router.get("/getallspecific/:category", async (req, res) => {
  try {
    const category = req.params.category;
    const projects = await Project.find({ category }).select(
      "_id name category title images"
    );
    if (projects.length === 0) {
      return res.status(404).send("No Category Project Found");
    }
    res.send(projects);
  } catch (err) {
    console.error("Error fetching projects by category:", err);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
