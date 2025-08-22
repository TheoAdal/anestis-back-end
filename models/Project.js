// models/Project.js
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    date: {
        type: String,
        required: true,
      },
    description: {
        type: String,
        required: true,
      },
    area: {
        type: String,
        required: true,
      },
    location: {
        type: String,
        required: true,
      },
    category : {
      type: String,
      required: true,
    },
    type: {
        type: String,
        required: true,
      },
      images: [{ type: String }]
      
  }, { collection: 'project', db: 'anestis' });
  
  const Project = mongoose.model("Project", projectSchema);
  
  
  module.exports = Project;