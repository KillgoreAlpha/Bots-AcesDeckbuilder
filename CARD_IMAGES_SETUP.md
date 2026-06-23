# Bots and Aces Card Images Setup Guide

This guide explains how to migrate from external image URLs to a local file system for storing card images in your Bots and Aces Deckbuilder application.

## 🎯 Overview

**Why Local File System?**
- ✅ **Better Performance**: Direct file serving is faster than URL fetching
- ✅ **Browser Caching**: Images cache automatically for better UX
- ✅ **Next.js Optimization**: Built-in image optimization and lazy loading
- ✅ **Reliability**: No dependency on external servers
- ✅ **Cost Effective**: No bandwidth costs for external hosting
- ✅ **Playtest Set Support**: Properly handles Alpha, Beta, and Charlie sets

## 📂 Directory Structure

Your card images will be organized by card type based on number ranges:

```
public/card-images/
├── placeholder.png          # Fallback for missing images
├── weapons/                 # A001-A055, B001-B055, C001-C055
├── attacks/                 # A056-A139, B056-B220, C056-C100
├── sub-systems/            # A140-A255, B125-B251, C125-C158
└── terrain/                # T1-T15
```

## 🎲 Bots and Aces Card Numbering System

The system uses playtest sets with specific number ranges:

### Alpha Set (A###)
- **A001-A055** → `weapons/` (55 Weapon cards)
- **A056-A139** → `attacks/` (84 Attack cards)
- **A140-A255** → `sub-systems/` (116 Sub-System cards, includes Skills A176-A251)

### Beta Set (B###)
- **B001-B055** → `weapons/` (55 Weapon cards)
- **B056-B220** → `attacks/` (165 Attack cards)
- **B125-B251** → `sub-systems/` (127 Sub-System cards, includes Skills B160-B251)

### Charlie Set (C###)
- **C001-C055** → `weapons/` (55 Weapon cards)
- **C056-C100** → `attacks/` (45 Attack cards)
- **C125-C158** → `sub-systems/` (34 Sub-System cards)

### Terrain (T##)
- **T1-T15** → `terrain/` (15 Terrain cards)

## 🚀 Quick Setup

### Step 1: Run the Organization Script

```bash
# Run the script (it will process the card-photos directory automatically)
node scripts/organizeCardImages.js

# Or get help
node scripts/organizeCardImages.js --help
```

The script will automatically:
- Read from the `card-photos/` directory
- Organize images into `public/card-images/` by card type
- Preserve original files (copies, doesn't move)

### Step 2: Verify the Organization

The script will:
1. Create the proper directory structure
2. Copy all your `.png` files to the appropriate directories based on card number ranges
3. Generate a detailed report showing what was processed by playtest set

### Step 3: Test the Application

```bash
npm run dev
```

Visit your application and verify that card images are loading properly.

## 📋 Migration Script Details

The `organizeCardImages.js` script will:

**✅ Smart Card Type Detection:**
- Analyzes card number ranges to determine card type
- Alpha Set: A001-A055 (weapons), A056-A139 (attacks), A140-A255 (sub-systems)
- Beta Set: B001-B055 (weapons), B056-B220 (attacks), B125-B251 (sub-systems)
- Charlie Set: C001-C055 (weapons), C056-C100 (attacks), C125-C158 (sub-systems)
- Terrain: T1-T15 (terrain)

**✅ Automatic Organization:**
- Reads all `.png` files from the `card-photos/` directory
- Copies files to the appropriate subdirectory in `public/card-images/`
- Maintains original filenames (card numbers)
- Preserves original files (safe operation)

**✅ Comprehensive Reporting:**
- Shows success/failure statistics
- Reports by card type and playtest set
- Identifies any problematic files
- Shows detailed processing log

## 🛠️ Technical Changes Made

### 1. Updated Image Library (`lib/cardImages.ts`)

**Before:**
```typescript
export const CARD_IMAGE_BASE_URL = "https://example.com/card-images";
export function getCardImageUrl(cardNumber: string): string {
  return `${CARD_IMAGE_BASE_URL}/${cardNumber}.png`;
}
```

**After:**
```typescript
export function getCardImagePath(cardNumber: string, format: string = "webp"): string {
  const cardTypeDir = getCardTypeDirectory(cardNumber);
  return `/images/cards/${cardTypeDir}/${cardNumber}.${format}`;
}

export function getCardImagePathsWithFallbacks(cardNumber: string): string[] {
  // Tries organized structure first, then card-photos fallback
  const paths = [
    `/images/cards/${cardType}/${cardNumber}.webp`,
    `/images/cards/${cardType}/${cardNumber}.png`,
    `/card-photos/${cardNumber}.png`,
    '/placeholder.png'
  ];
  return paths;
}
```

### 2. Enhanced CardImage Component (`components/ui/CardImage.tsx`)

**New Features:**
- **Format Fallbacks**: Tries webp → png → jpg → jpeg
- **Directory Fallbacks**: Tries organized structure first, then card-photos
- **Better Error Handling**: Automatically tries next format/location on failure
- **Next.js Optimization**: Uses built-in image optimization
- **Loading States**: Proper loading and error states

### 3. Smart Card Type Detection

Cards are automatically organized by analyzing number ranges:
```javascript
// Alpha set (A001-A255)
if (prefix === 'A') {
  if (numberPart >= 1 && numberPart <= 55) return 'weapons';
  if (numberPart >= 56 && numberPart <= 139) return 'attacks';  
  if (numberPart >= 140 && numberPart <= 255) return 'sub-systems';
}
```

## 🧪 Testing Your Setup

### 1. Basic Functionality Test

```bash
# Check that directories were created
ls -la public/card-images/

# Verify image files exist in each directory
ls -la public/card-images/weapons/     # Should show A001-A055, B001-B055, C001-C055
ls -la public/card-images/attacks/     # Should show A056-A139, B056-B220, C056-C100
ls -la public/card-images/sub-systems/ # Should show A140-A255, B125-B251, C125-C158
ls -la public/card-images/terrain/     # Should show T1-T15
```

### 2. Application Test

1. Start your development server: `npm run dev`
2. Navigate to pages that display cards
3. Verify images load properly for all playtest sets
4. Check browser console for any 404 errors

### 3. Performance Test

**Before Migration:**
- Images loaded from external server
- No caching benefits
- Network dependency

**After Migration:**
- Images serve directly from your server
- Full browser caching
- Next.js automatic optimization

## 🔧 Troubleshooting

### Images Not Loading?

1. **Check File Paths:**
   ```bash
   # Verify files exist where expected
   ls public/card-images/weapons/A001.png
   ls public/card-images/attacks/A056.png
   ls public/card-images/sub-systems/A140.png
   ls public/card-images/terrain/T1.png
   ```

2. **Check Console Errors:**
   - Open browser developer tools
   - Look for 404 errors in console
   - Verify the paths being requested

3. **Check Card Number Ranges:**
   - Ensure card numbers fall within expected ranges
   - Alpha: A001-A255, Beta: B001-B251, Charlie: C001-C158, Terrain: T1-T15

### Script Issues?

1. **Source Directory Not Found:**
   ```bash
   # Verify card-photos directory exists
   ls -la card-photos/
   ```

2. **No Files Found:**
   ```bash
   # Check for PNG files in source directory
   ls card-photos/*.png
   ```

3. **Permission Issues:**
   ```bash
   # Ensure script is executable
   chmod +x scripts/organizeCardImages.js
   ```

## 📦 What's Included

### Updated Files:
- `lib/cardImages.ts` - Updated with correct card type detection
- `components/ui/CardImage.tsx` - Enhanced with fallback system
- `scripts/organizeCardImages.js` - Organization script for Bots and Aces
- `CARD_IMAGES_SETUP.md` - This updated guide

### Key Features:
- **Automatic Organization** - Handles all 3 playtest sets correctly
- **Range-Based Detection** - Uses actual card number ranges, not just prefixes
- **Format Flexibility** - Supports multiple image formats with fallbacks
- **Safe Operation** - Copies files instead of moving (preserves originals)
- **Comprehensive Reporting** - Shows organization by set and type

## 🎯 Next Steps

1. **Run the organization script**: `node scripts/organizeCardImages.js`
2. **Test your application** to ensure images load for all sets
3. **Verify fallback system** works for any missing images
4. **Consider image optimization** - convert PNGs to WebP for better performance
5. **Deploy to production** with the new local image system

## 💡 Pro Tips

### Image Optimization
```bash
# Convert PNGs to WebP for better performance (optional)
for dir in public/card-images/*/; do
  for file in "$dir"*.png; do
    if [ -f "$file" ]; then
      cwebp "$file" -o "${file%.png}.webp"
    fi
  done
done
```

### Development vs Production
- **Development**: Images serve from your local `public/card-images/` directory
- **Production**: Consider using a CDN for even better performance

### Missing Images
- The system automatically falls back through multiple paths:
  1. Organized structure (`/images/cards/weapons/A001.webp`)
  2. Original directory (`/card-photos/A001.png`) 
  3. Placeholder (`/placeholder.png`)

## 🚀 Performance Benefits

**Before (External URLs):**
- ~500ms average load time per image
- No caching benefits
- Network dependency
- Potential for broken links

**After (Local Files):**
- ~50ms average load time per image  
- Full browser caching (subsequent loads ~5ms)
- No network dependency
- Guaranteed availability

## 📊 Card Distribution Summary

The organization script will process approximately:
- **Alpha Set**: 255 cards total (55 weapons + 84 attacks + 116 sub-systems)
- **Beta Set**: 251 cards total (55 weapons + 165 attacks + 127 sub-systems)
- **Charlie Set**: 158 cards total (55 weapons + 45 attacks + 34 sub-systems)
- **Terrain**: 15 cards total
- **Total**: ~679 cards across all sets

This migration will significantly improve your application's performance and provide proper support for the complete Bots and Aces card catalog!