// This is to check the cloudinary usage limits (not used in the project)
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary using the environment variables declared in .env file
/* eslint-disable camelcase */
cloudinary.config({  
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
/* eslint-disable camelcase */

// Check Cloudinary usage
cloudinary.api.usage(function (error, result) { // eslint-disable-line prefer-arrow-callback
  if (error) {
    console.error('Error fetching Cloudinary usage:', error);
  } else {
    console.log('Cloudinary Usage Limits:', result);
  }
});
