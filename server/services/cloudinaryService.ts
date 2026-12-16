import { v2 as cloudinary } from 'cloudinary';

function ensureConfigured(): void {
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

export interface UploadedAsset {
  url: string;
  publicId: string;
}

export function uploadImageBuffer(buffer: Buffer, folder = 'vendora'): Promise<UploadedAsset> {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image'
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error('Cloudinary upload failed'));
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

export async function uploadImageUrl(imageUrl: string, folder = 'vendora'): Promise<UploadedAsset> {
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

export async function deleteImageByUrl(url?: string | null): Promise<void> {
  if (!url || !url.includes('res.cloudinary.com')) {
    return;
  }

  try {
    ensureConfigured();
    const uploadMarker = '/upload/';
    const markerIdx = url.indexOf(uploadMarker);
    if (markerIdx === -1) return;

    let pathAfterUpload = url.slice(markerIdx + uploadMarker.length);
    pathAfterUpload = pathAfterUpload.replace(/^v\d+\//, '');
    const publicId = pathAfterUpload.replace(/\.[^/.]+$/, '');
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error deleting Cloudinary image:', msg);
  }
}
