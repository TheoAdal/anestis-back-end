// uploadConfig.js
const multer = require('multer');
const multerS3 = require('multer-s3');
const s3 = require('./awsConfig.js'); // Import the configured S3 instance

const upload = multer({
    storage: multerS3({
      s3: s3,
      bucket: process.env.AWS_BUCKET_NAME,
      acl: 'public-read',
      metadata: (req, file, cb) => {
        cb(null, { fieldName: file.fieldname });
      },
      key: (req, file, cb) => {
        cb(null, `projects/${Date.now().toString()}-${file.originalname}`);
      }
    })
  });

module.exports = upload;
