const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const path = require('path');

// configure cloudinary using the env variables declared in .env file
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder: 'assignment_attachments',
      resource_type: file.mimetype.startsWith('video/') ? 'video' : 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'svg', 'gif', 'mp4'],
    };
  },
});

module.exports = { cloudinary, storage };
