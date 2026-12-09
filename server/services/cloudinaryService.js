const { v2: cloudinary } = require('cloudinary');

function ensureConfigured() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured'
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET
  });
}

/**
 * Upload an in-memory image buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder
 * @returns {Promise<{ url: string, publicId: string }>}
 */
function uploadImageBuffer(buffer, folder = 'vendora') {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image'
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    stream.end(buffer);
  });
}

/**
 * Upload an image from a remote URL to Cloudinary.
 * @param {string} imageUrl
 * @param {string} folder
 * @returns {Promise<{ url: string, publicId: string }>}
 */
async function uploadImageUrl(imageUrl, folder = 'vendora') {
  ensureConfigured();
  const result = await cloudinary.uploader.upload(imageUrl, {
    folder,
    resource_type: 'image'
  });
  return {
    url: result.secure_url,
    publicId: result.public_id
  };
}

/**
 * Extract Cloudinary public_id from a secure_url and delete it if valid.
 * @param {string} url
 */
async function deleteImageByUrl(url) {
  if (!url || !url.includes('res.cloudinary.com')) {
    return;
  }

  try {
    ensureConfigured();
    const uploadMarker = '/upload/';
    const markerIdx = url.indexOf(uploadMarker);
    if (markerIdx === -1) return;

    let pathAfterUpload = url.slice(markerIdx + uploadMarker.length);
    // Strip optional version segment (e.g. v1712345678/)
    pathAfterUpload = pathAfterUpload.replace(/^v\d+\//, '');
    // Strip file extension
    const publicId = pathAfterUpload.replace(/\.[^/.]+$/, '');
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (err) {
    console.error('Error deleting Cloudinary image:', err.message);
  }
}

module.exports = {
  uploadImageBuffer,
  uploadImageUrl,
  deleteImageByUrl
};
