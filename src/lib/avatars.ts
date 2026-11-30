export const DEFAULT_AVATAR_URL = '/src/assets/images/student_avatar_default_1795939800801.jpg';

export interface PresetAvatar {
  id: string;
  label: string;
  url: string;
}

export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'default',
    label: 'Classic Student',
    url: '/src/assets/images/student_avatar_default_1795939800801.jpg',
  },
  {
    id: 'coder',
    label: 'CS Coder',
    url: '/src/assets/images/avatar_coder_violet_1795950277514.jpg',
  },
  {
    id: 'scholar',
    label: 'Studio Scholar',
    url: '/src/assets/images/avatar_scholar_emerald_1795950278386.jpg',
  },
  {
    id: 'explorer',
    label: 'Tech Explorer',
    url: '/src/assets/images/avatar_minimal_astronaut_1795950278691.jpg',
  },
  {
    id: 'owl',
    label: 'Night Owl',
    url: '/src/assets/images/avatar_academic_owl_1795950278883.jpg',
  },
];

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);

export function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.has(file.type)) {
      reject(new Error('Please select a PNG, JPG, WebP, or GIF image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image must be 5 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas is unavailable.'));
          return;
        }

        // Center-crop square from source image
        const minDim = Math.min(img.width, img.height);
        const sx = Math.max(0, (img.width - minDim) / 2);
        const sy = Math.max(0, (img.height - minDim) / 2);

        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        if (dataUrl.length > 350_000) {
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
