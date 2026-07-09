import path from 'path';

// Central place for which image formats avatar uploads support -- add a new
// format (e.g. webp) by adding one entry here instead of touching every
// route that reads/writes avatar files.
export const AVATAR_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

export const AVATAR_EXTENSIONS = Object.values(AVATAR_MIME_EXTENSIONS);

export function getAvatarsDir(): string {
  return path.join(process.cwd(), 'public', 'uploads', 'avatars');
}

export function getAvatarPath(userId: string, extension: string): string {
  return path.join(getAvatarsDir(), path.basename(userId) + extension);
}
