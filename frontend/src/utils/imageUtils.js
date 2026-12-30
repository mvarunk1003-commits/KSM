import API_BASE from '../config/api';

const ASSET_SERVER_BASE = API_BASE.replace(/\/api\/?$/, '');

// Utility function to get the correct image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // If it starts with /assets, it's already in the correct format
  if (imagePath.startsWith('/assets')) {
    return `${ASSET_SERVER_BASE}${imagePath}`;
  }
  
  // If it starts with /uploads (old format), convert to /assets
  if (imagePath.startsWith('/uploads')) {
    const filename = imagePath.split('/').pop();
    return `${ASSET_SERVER_BASE}/assets/${filename}`;
  }
  
  // Default case: assume it's a filename and prepend /assets
  return `${ASSET_SERVER_BASE}/assets/${imagePath}`;
};

// Utility function to get image URL for public assets
export const getPublicAssetUrl = (assetPath) => {
  if (!assetPath) return '';
  
  // If it's already a full URL, return as is
  if (assetPath.startsWith('http')) {
    return assetPath;
  }
  
  // Remove leading slash if present
  const cleanPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${ASSET_SERVER_BASE}/${cleanPath}`;
};

// Check if a file is a PDF
export const isPdfFile = (filePath) => {
  if (!filePath || typeof filePath !== 'string') return false;
  return filePath.toLowerCase().split('?')[0].endsWith('.pdf');
};

// Check if a file is a video
export const isVideoFile = (filePath) => {
  if (!filePath || typeof filePath !== 'string') return false;
  const clean = filePath.toLowerCase().split('?')[0];
  return ['.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv'].some((ext) => clean.endsWith(ext));
};

// Open any image, file or PDF in a new browser tab
export const openMediaInNewTab = (mediaPath) => {
  if (!mediaPath) return;
  const fullUrl = getImageUrl(mediaPath);
  window.open(fullUrl, '_blank', 'noopener,noreferrer');
};

/**
 * Automatically compress an image File in the browser before upload.
 * Non-image files (e.g. PDFs, spreadsheets), SVGs, and animated GIFs pass through unchanged.
 */
export const compressImageFile = (file, options = {}) => {
  const {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 0.82
  } = options;

  if (!file || typeof file !== 'object' || !file.type || !file.type.startsWith('image/')) {
    return Promise.resolve(file);
  }

  // Skip vector / animated formats
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return Promise.resolve(file);
  }

  // Skip already-compact files (< 250 KB)
  if (file.size <= 250 * 1024) {
    return Promise.resolve(file);
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Keep PNG for transparency-capable files under 2MP, otherwise use WebP/JPEG for strong compression
      let outputMime = file.type;
      if (file.type === 'image/png' && file.size > 1.5 * 1024 * 1024) {
        outputMime = 'image/webp';
      } else if (file.type !== 'image/png' && file.type !== 'image/webp') {
        outputMime = 'image/jpeg';
      }

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }

          const extMap = {
            'image/jpeg': '.jpg',
            'image/webp': '.webp',
            'image/png': '.png'
          };
          const newExt = extMap[outputMime] || '';
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          const compressedName = newExt ? `${baseName}${newExt}` : file.name;

          try {
            const compressedFile = new File([blob], compressedName, {
              type: outputMime,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } catch (err) {
            resolve(file);
          }
        },
        outputMime,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

export const compressImageFiles = (files, options = {}) => {
  if (!Array.isArray(files) || files.length === 0) {
    return Promise.resolve([]);
  }
  return Promise.all(files.map((file) => compressImageFile(file, options)));
};

