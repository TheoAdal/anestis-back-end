// routes/PostProjectRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const s3 = require('../awsConfig');
const Project = require('../models/Project'); 
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

const uploadFileToS3 = (filePath, bucketName, fileName) => {
  const file = fs.readFileSync(filePath);
  const params = {
    Bucket: bucketName,
    Key: fileName, // Use the original file name or any custom name
    Body: file,
    
  };

  return s3.upload(params).promise();
};

// route to patch project
router.patch('/editproject/:id', upload.array('images', 10), async (req, res) => {
    try {
      const projectId = req.params.id;
      const {
        name,
        title,
        date,
        description,
        area,
        location,
        category,
        type,
      } = req.body;
  
      // Find the project by ID
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).send('Project not found');
      }
  
      // Update project fields if provided
      if (name) project.name = name;
      if (title) project.title = title;
      if (date) project.date = date;
      if (description) project.description = description;
      if (area) project.area = area;
      if (location) project.location = location;
      if (category) project.category = category;
      if (type) project.type = type;
  
      // Upload new images if any are provided
      if (req.files && req.files.length > 0) {
        const imageUrls = await Promise.all(
          req.files.map(async (file) => {
            const fileName = `projects/${Date.now().toString()}-${file.originalname}`;
            const data = await uploadFileToS3(file.path, process.env.AWS_BUCKET_NAME, fileName);
            // Remove file from local uploads directory
            fs.unlinkSync(file.path);
            return data.Location;
          })
        );
        // Update the images field in the project
        project.images = imageUrls;  // You can choose to append or overwrite existing images
      }
  
      // Save updated project
      await project.save();
  
      res.status(200).send('Project updated successfully!');
    } catch (err) {
      console.error('Error updating project:', err);
      res.status(500).send('Internal Server Error');
    }
  });

// Route to add image(s) in a project
  router.patch('/addimages/:id', upload.array('images', 10), async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await Project.findById(projectId);
      
      if (!project) {
        return res.status(404).send('Project not found');
      }
  
      if (req.files && req.files.length > 0) {
        const newImageUrls = await Promise.all(
          req.files.map(async (file) => {
            const fileName = `projects/${Date.now().toString()}-${file.originalname}`;
            const data = await uploadFileToS3(file.path, process.env.AWS_BUCKET_NAME, fileName);
            fs.unlinkSync(file.path);
            return data.Location;
          })
        );
  
        project.images = [...project.images, ...newImageUrls]; // Append new images
      }
  
      await project.save();
      res.status(200).send('Images added successfully!');
    } catch (err) {
      console.error('Error adding images:', err);
      res.status(500).send('Internal Server Error');
    }
  });
  

  // Route to replace a specific image in a project
router.patch('/replaceimage/:id/:imageIndex', upload.single('image'), async (req, res) => {
  try {
    const { id, imageIndex } = req.params;

    // Find the project by ID
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).send('Project not found');
    }

    // Upload new image to S3
    const fileName = `projects/${Date.now().toString()}-${req.file.originalname}`;
    const data = await uploadFileToS3(req.file.path, process.env.AWS_BUCKET_NAME, fileName);

    // Remove file from local uploads directory
    fs.unlinkSync(req.file.path);

    // Replace the image at the specific index
    project.images[imageIndex] = data.Location;

    // Save the updated project
    await project.save();
    res.status(200).send('Image replaced successfully!');
  } catch (err) {
    console.error('Error replacing image:', err);
    res.status(500).send('Internal Server Error');
  }
});


  // Route to delete a specific image in a project
router.delete('/deleteimage/:id/:imageIndex', async (req, res) => {
  try { 
    const { id, imageIndex } = req.params;

    // Find the project by ID
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).send('Project not found');
    }

    // Remove the image from the array
    project.images.splice(imageIndex, 1);

    // Save the updated project
    await project.save();
    res.status(200).send('Image deleted successfully!');
  } catch (err) {
    console.error('Error deleting image:', err);
    res.status(500).send('Internal Server Error');
  }
});


module.exports = router;