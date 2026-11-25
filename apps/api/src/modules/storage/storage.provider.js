import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';

/**
 * StorageProvider Interface / Base Class
 */
export class StorageProvider {
  async save({ buffer, originalname, mimeType }) {
    throw new Error('save() must be implemented by concrete StorageProvider');
  }

  async delete(filename) {
    throw new Error('delete() must be implemented by concrete StorageProvider');
  }
}

/**
 * Magic Bytes Detector for Image Security
 * Ensures user cannot bypass security by renaming an .exe, .html, or .svg to .png
 */
export function validateImageMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) {
    throw new Error('Invalid or corrupted image file');
  }

  const headerHex = buffer.subarray(0, 12).toString('hex').toLowerCase();

  // Check SVG / XML signature
  const headerAscii = buffer.subarray(0, 50).toString('utf8').toLowerCase();
  if (headerAscii.includes('<svg') || headerAscii.includes('<?xml') || headerAscii.includes('<!doctype svg')) {
    const err = new Error('SVG images are strictly prohibited for security reasons');
    err.statusCode = 400;
    throw err;
  }

  // JPEG: Starts with FF D8 FF
  if (headerHex.startsWith('ffd8ff')) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }

  // PNG: Starts with 89 50 4E 47 0D 0A 1A 0A
  if (headerHex.startsWith('89504e470d0a1a0a')) {
    return { mime: 'image/png', ext: '.png' };
  }

  // WebP: Starts with 52 49 46 46 (RIFF) and has 57 45 42 50 (WEBP) at offset 8-12
  if (headerHex.startsWith('52494646') && headerHex.substring(16, 24) === '57454250') {
    return { mime: 'image/webp', ext: '.webp' };
  }

  const err = new Error('Unsupported image format. Allowed formats: JPEG, PNG, WebP only.');
  err.statusCode = 400;
  throw err;
}

/**
 * Local Disk Storage Provider (for development & portable self-hosting)
 */
export class LocalStorageProvider extends StorageProvider {
  constructor(options = {}) {
    super();
    this.uploadDir = options.uploadDir || path.resolve(process.cwd(), 'uploads');
    const base = process.env.PUBLIC_BASE_URL ? process.env.PUBLIC_BASE_URL.replace(/\/$/, '') : 'http://localhost:4000';
    this.publicBaseUrl = options.publicBaseUrl || `${base}/uploads`;

    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async save({ buffer, originalname }) {
    // 1. Magic bytes validation
    const { mime, ext } = validateImageMagicBytes(buffer);

    // 2. Max 5MB validation
    const MAX_SIZE = 5 * 1024 * 1024;
    if (buffer.length > MAX_SIZE) {
      const err = new Error('File size exceeds maximum allowed limit of 5 MB');
      err.statusCode = 400;
      throw err;
    }

    // 3. Unique random filename
    const fileId = crypto.randomUUID();
    const originalFilename = `${fileId}${ext}`;
    const originalFilePath = path.join(this.uploadDir, originalFilename);

    // Save original
    await fs.promises.writeFile(originalFilePath, buffer);

    let thumbnailUrl = null;
    let mediumUrl = null;

    // 4. Generate variants using sharp
    try {
      const thumbFilename = `${fileId}-thumb.webp`;
      const mediumFilename = `${fileId}-medium.webp`;

      await sharp(buffer)
        .resize(150, 150, { fit: 'cover' })
        .webp({ quality: 80 })
        .toFile(path.join(this.uploadDir, thumbFilename));

      await sharp(buffer)
        .resize(600, 600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(path.join(this.uploadDir, mediumFilename));

      thumbnailUrl = `${this.publicBaseUrl}/${thumbFilename}`;
      mediumUrl = `${this.publicBaseUrl}/${mediumFilename}`;
    } catch (err) {
      // In case sharp transformation has an issue, fallback gracefully to original
      console.warn('Sharp image variant generation skipped:', err.message);
    }

    return {
      filename: originalFilename,
      url: `${this.publicBaseUrl}/${originalFilename}`,
      thumbnailUrl: thumbnailUrl || `${this.publicBaseUrl}/${originalFilename}`,
      mediumUrl: mediumUrl || `${this.publicBaseUrl}/${originalFilename}`,
      size: buffer.length,
      mimeType: mime,
    };
  }

  async delete(filename) {
    if (!filename) return false;
    const safeFilename = path.basename(filename);
    const filePath = path.join(this.uploadDir, safeFilename);

    try {
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
    } catch (err) {
      console.warn('Failed to delete file from local storage:', err.message);
    }
    return false;
  }
}

// Singleton instance
let currentProvider = new LocalStorageProvider();

export function getStorageProvider() {
  return currentProvider;
}

export function setStorageProvider(provider) {
  currentProvider = provider;
}
