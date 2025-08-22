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

router.post('/upload-project', upload.array('images', 10), async (req, res) => {
  try {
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

    // Check if project with the same name exists
    const existingProject = await Project.findOne({ name });
    if (existingProject) {
      return res.status(400).send('A project with this name already exists');
    }

    // Upload images to S3
    const imageUrls = await Promise.all(
      req.files.map(async (file) => {
        const fileName = `projects/${Date.now().toString()}-${file.originalname}`;
        const data = await uploadFileToS3(file.path, process.env.AWS_BUCKET_NAME, fileName);

        // Remove the file from the local uploads directory
        fs.unlinkSync(file.path);

        return data.Location;
      })
    );

    // Create new project
    const newProject = new Project({
      name,
      title,
      date,
      description,
      area,
      location,
      category,
      type,
      images: imageUrls,
    });

    // Save to db
    await newProject.save();

    res.status(201).send('Project and images uploaded successfully!');
  } catch (err) {
    console.error('Error uploading project and images:', err);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;