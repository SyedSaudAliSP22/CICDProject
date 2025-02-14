const multer = require('multer');
const crypto = require('crypto');
const { storage } = require('../cloudinaryConfig');

// generate hash for files uploaded by users
const generateFileHash = (file) => {
  const content = `${file.originalname}-${file.size}`;
  return crypto.createHash('sha256').update(content).digest('hex');
};

// choose the file types allowed for upload
const fileFilter = (req, file, cb) => {
  const allowedMimeType = [
    'image/jpeg',
    'image/png',
    'image/svg+xml',
    'image/gif',
    'video/mp4',
  ];

  if (allowedMimeType.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only images (JPG, PNG, SVG, GIF) and videos (MP4) are allowed.'
      ),
      false
    );
  }
};

// Configure multer upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: fileFilter,
});

module.exports = { upload, generateFileHash };
