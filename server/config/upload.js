const multer = require('multer');
const path = require('path');

/**
 * Create a configured multer instance using memoryStorage for Cloudinary uploads.
 * @returns {import('multer').Multer}
 */
function createImageUpload() {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, cb) {
      const filetypes = /jpeg|jpg|png|webp/;
      const mimetype = filetypes.test(file.mimetype);
      const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

      if (mimetype && extname) {
        return cb(null, true);
      }
      cb(new Error('Only .png, .jpg, .jpeg and .webp format allowed!'));
    }
  });
}

module.exports = { createImageUpload };
