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

