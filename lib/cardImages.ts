/**
 * Card Image Management System
 *
 * Utilities for managing card images stored in the local file system.
 * Images are stored in /public/images/cards/ directory and organized by card type.
 */

// Local image directory structure
const CARD_IMAGE_BASE_PATH = "/card-images";

// Supported image formats (in order of preference)
const SUPPORTED_FORMATS = ["webp", "png", "jpg", "jpeg"] as const;
type ImageFormat = typeof SUPPORTED_FORMATS[number];

/**
 * Generate the local path for a card image based on its card number
 * Uses format detection to find the best available image
 *
 * @param cardNumber - The card number (e.g., "A001", "T1", "W015")
 * @param preferredFormat - Preferred image format (defaults to webp for best performance)
 * @returns Local path to the card image
 *
 * @example
 * getCardImagePath("A001") // "/images/cards/attacks/A001.webp"
 * getCardImagePath("W015") // "/images/cards/weapons/W015.webp"
 * getCardImagePath("T1")   // "/images/cards/terrain/T1.webp"
 */
export function getCardImagePath(cardNumber: string, preferredFormat: ImageFormat = "webp", cardType?: string): string {
  if (!cardNumber) {
    return getPlaceholderImagePath();
  }

  const cardTypeDir = getCardTypeDirectory(cardNumber, cardType);
  return `${CARD_IMAGE_BASE_PATH}/${cardTypeDir}/${cardNumber}.${preferredFormat}`;
}

/**
 * Get card type directory based on card number and ranges
 * Handles Bots and Aces card numbering system: A/B/C playtest sets
 */
export function getCardTypeDirectory(cardNumber: string, cardType?: string): string {
  if (!cardNumber) return "misc";

  // C239 and C251 exist as both attacks and skills — use cardType when provided
  if (cardType) {
    const t = cardType.toLowerCase();
    if (t === 'skill') return 'skills';
    if (t === 'attack') return 'attacks';
    if (t === 'weapon') return 'weapons';
    if (t === 'subsystem' || t === 'sub_system' || t === 'sub-system') return 'sub-systems';
    if (t === 'terrain') return 'terrain';
    if (t === 'extra') return 'extras';
  }

  const prefix = cardNumber.charAt(0).toUpperCase();
  const numberPart = parseInt(cardNumber.slice(1), 10);
  
  // Terrain cards (T1-T15)
  if (prefix === 'T') {
    return 'terrain';
  }

  // Extras / tokens (X-series)
  if (prefix === 'X') {
    return 'extras';
  }
  
  // Alpha set (A001-A255)
  if (prefix === 'A') {
    if (numberPart >= 1 && numberPart <= 55) return 'weapons';
    if (numberPart >= 56 && numberPart <= 139) return 'attacks';
    if (numberPart >= 140 && numberPart <= 175) return 'sub-systems';
    if (numberPart >= 176 && numberPart <= 251) return 'skills';
    if (numberPart >= 252 && numberPart <= 255) return 'sub-systems';
  }

  // Beta set (B001-B251)
  if (prefix === 'B') {
    if (numberPart >= 1 && numberPart <= 55) return 'weapons';
    if (numberPart >= 56 && numberPart <= 124) return 'attacks';
    if (numberPart >= 125 && numberPart <= 159) return 'sub-systems';
    // B204 and B207-B220 are weapon special attacks, not skills
    if (numberPart === 204 || (numberPart >= 207 && numberPart <= 220)) return 'attacks';
    if (numberPart >= 160 && numberPart <= 251) return 'skills';
  }

  // Charlie set (C001-C253)
  if (prefix === 'C') {
    if (numberPart >= 1   && numberPart <= 55)  return 'weapons';
    if (numberPart >= 56  && numberPart <= 100) return 'attacks';
    if (numberPart >= 125 && numberPart <= 158) return 'sub-systems';
    if (numberPart === 159)                      return 'skills';
    if (numberPart >= 160 && numberPart <= 173) return 'attacks';
    if (numberPart >= 174 && numberPart <= 219) return 'skills';
    if (numberPart >= 220 && numberPart <= 239) return 'attacks';
    if (numberPart >= 240 && numberPart <= 250) return 'skills';
    if (numberPart === 251)                      return 'attacks';
    if (numberPart >= 252 && numberPart <= 253) return 'skills';
  }
  
  return 'misc';
}

/**
 * Get a placeholder image path for cards without images
 */
export function getPlaceholderImagePath(): string {
  return '/placeholder.png';
}

/**
 * Get card image path with format fallbacks
 * Tries multiple formats to find an available image
 *
 * @param cardNumber - The card number
 * @returns Array of possible image paths in order of preference
 */
export function getCardImagePathsWithFallbacks(cardNumber: string, cardType?: string): string[] {
  if (!cardNumber) {
    return [getPlaceholderImagePath()];
  }

  const cardTypeDir = getCardTypeDirectory(cardNumber, cardType);
  const paths: string[] = [];
  
  // Try organized directory structure first
  for (const format of SUPPORTED_FORMATS) {
    paths.push(`${CARD_IMAGE_BASE_PATH}/${cardTypeDir}/${cardNumber}.${format}`);
  }
  
  // No additional fallback needed - card-images is the only location
  
  // Final fallback
  paths.push('/placeholder.png');
  
  return paths;
}

/**
 * Get the safest card image path (always returns a valid path)
 * Use this when you want to ensure an image path is always returned
 *
 * @param cardNumber - The card number
 * @returns Card image path or placeholder path
 */
export function getCardImagePathSafe(cardNumber?: string | null): string {
  if (!cardNumber || !isValidCardNumber(cardNumber)) {
    return getPlaceholderImagePath();
  }
  return getCardImagePath(cardNumber);
}

/**
 * Check if a card number appears valid
 *
 * @param cardNumber - The card number to check
 * @returns boolean indicating if the card number appears valid
 */
export function isValidCardNumber(cardNumber: string): boolean {
  if (!cardNumber || typeof cardNumber !== 'string') {
    return false;
  }

  // Pattern: A/B/C followed by 3 digits, or T followed by 1-2 digits
  const pattern = /^[ABC]\d{3}$|^T\d{1,2}$/;
  return pattern.test(cardNumber);
}

/**
 * Preload a card image for better performance
 * Useful for improving perceived performance
 *
 * @param cardNumber - The card number to preload
 */
export function preloadCardImage(cardNumber: string): void {
  if (typeof window === 'undefined') return; // Server-side guard

  const img = new Image();
  img.src = getCardImagePath(cardNumber);
}

/**
 * Preload multiple card images
 *
 * @param cardNumbers - Array of card numbers to preload
 */
export function preloadCardImages(cardNumbers: string[]): void {
  if (typeof window === 'undefined') return; // Server-side guard

  cardNumbers.forEach(cardNumber => {
    preloadCardImage(cardNumber);
  });
}

/**
 * Get image path for a card object from any card type
 * Handles the polymorphic card system
 *
 * @param card - Any card object with a cardNumber property
 * @returns Card image path
 */
export function getCardImageFromCard(card: { cardNumber: string }): string {
  return getCardImagePath(card.cardNumber);
}

/**
 * Card image sizes for responsive images
 * These match typical card aspect ratio (5:7)
 */
export const CARD_IMAGE_SIZES = {
  thumbnail: { width: 150, height: 210 },  // Small list view
  card: { width: 300, height: 420 },       // Normal card view
  large: { width: 450, height: 630 },      // Detailed view
  full: { width: 600, height: 840 },       // Full-size preview
} as const;

export type CardImageSize = keyof typeof CARD_IMAGE_SIZES;

/**
 * Get responsive image sizes string for Next.js Image component
 */
export function getCardImageSizes(): string {
  return "(max-width: 640px) 150px, (max-width: 1024px) 300px, 450px";
}

/**
 * Get the directory structure for organizing card images
 * Useful for setting up the file system
 */
export function getCardImageDirectories(): string[] {
  return [
    'weapons',
    'attacks',
    'sub-systems',
    'skills',
    'terrain',
    'extras',
    'misc'
  ];
}

/**
 * Generate the expected file system structure
 * Useful for documentation and setup scripts
 */
export function getExpectedFileStructure(): Record<string, string[]> {
  return {
    '/public/images/cards/': [
      'placeholder.png',
      'weapons/',
      'attacks/',
      'skills/', 
      'subsystems/',
      'terrain/',
      'bots/',
      'misc/'
    ]
  };
}

/**
 * Validate if an image file exists (client-side check)
 * Note: This is a basic check and may not work for all scenarios
 */
export async function checkImageExists(imagePath: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  
  try {
    const response = await fetch(imagePath, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Migration helper: Convert external URL to local path
 * Useful for migrating from external image hosting
 */
export function convertExternalUrlToLocal(externalUrl: string): string | null {
  try {
    const url = new URL(externalUrl);
    const filename = url.pathname.split('/').pop();
    
    if (!filename) return null;
    
    // Extract card number from filename (remove extension)
    const cardNumber = filename.replace(/\.[^/.]+$/, "");
    
    return getCardImagePath(cardNumber);
  } catch {
    return null;
  }
}
