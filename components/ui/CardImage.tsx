import Image from "next/image";
import { memo, useState } from "react";
import {
  getCardImagePath,
  getCardImagePathsWithFallbacks,
  getPlaceholderImagePath,
  CARD_IMAGE_SIZES,
  getCardImageSizes,
} from "../../lib/cardImages";

interface CardImageProps {
  cardNumber: string;
  cardName?: string;
  cardType?: string;
  size?: "thumbnail" | "card" | "large" | "full";
  className?: string;
  priority?: boolean;
  onClick?: () => void;
}

/**
 * CardImage Component
 *
 * Displays a card image from the local file system.
 * Handles loading states, format fallbacks, and placeholder on error.
 *
 * @example
 * <CardImage cardNumber="A001" cardName="Beam Sword" size="card" />
 */
function CardImage({
  cardNumber,
  cardName,
  cardType,
  size = "card",
  className = "",
  priority = false,
  onClick,
}: CardImageProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Get dimensions based on size
  const dimensions = CARD_IMAGE_SIZES[size];

  // Get image paths with fallbacks (try multiple formats)
  const imagePaths = getCardImagePathsWithFallbacks(cardNumber, cardType);
  
  // Current image path to try
  const currentImagePath = imageError ? getPlaceholderImagePath() : imagePaths[currentImageIndex];

  // Alt text for accessibility
  const altText = cardName
    ? `${cardName} (${cardNumber})`
    : `Card ${cardNumber}`;

  const handleError = () => {
    // Try next format/fallback before giving up
    if (currentImageIndex < imagePaths.length - 1) {
      setCurrentImageIndex(prev => prev + 1);
      setIsLoading(true);
    } else {
      setImageError(true);
      setIsLoading(false);
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  const isResponsive = className.includes('w-full');

  return (
    <div
      className={`relative ${isResponsive ? 'block' : 'inline-block'} ${className} ${
        onClick ? "cursor-pointer" : ""
      }`}
      onClick={onClick}
      style={
        isResponsive
          ? { aspectRatio: `${dimensions.width} / ${dimensions.height}` }
          : { width: dimensions.width, height: dimensions.height }
      }
    >
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-cs-raised animate-pulse rounded-lg" />
      )}

      {/* Card image */}
      <Image
        src={currentImagePath}
        alt={altText}
        width={dimensions.width}
        height={dimensions.height}
        priority={priority}
        onError={handleError}
        onLoad={handleLoad}
        className={`rounded-lg ${isLoading ? "opacity-0" : "opacity-100"} transition-opacity duration-300`}
        sizes={getCardImageSizes()}
        quality={90}
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
        style={isResponsive ? { width: '100%', height: 'auto' } : undefined}
      />

      {/* Error overlay */}
      {imageError && (
        <div className="absolute inset-0 flex items-center justify-center bg-cs-surface/75 rounded-lg">
          <div className="text-center text-white p-4">
            <svg
              className="w-12 h-12 mx-auto mb-2 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">{cardNumber}</p>
            {cardName && <p className="text-xs opacity-75">{cardName}</p>}
          </div>
        </div>
      )}

      {/* Card number overlay (optional) */}
      {!imageError && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200 p-2 rounded-b-lg">
          <p className="text-white text-xs font-semibold">{cardNumber}</p>
          {cardName && (
            <p className="text-white text-xs opacity-90">{cardName}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(CardImage);

/**
 * Simple card image without loading states or error handling
 * Use this for simpler use cases
 */
export function SimpleCardImage({
  cardNumber,
  cardName,
  cardType,
  size = "card",
  className = "",
}: Omit<CardImageProps, "priority" | "onClick">) {
  const dimensions = CARD_IMAGE_SIZES[size];
  const imagePath = getCardImagePath(cardNumber, 'webp', cardType);
  const altText = cardName
    ? `${cardName} (${cardNumber})`
    : `Card ${cardNumber}`;

  return (
    <Image
      src={imagePath}
      alt={altText}
      width={dimensions.width}
      height={dimensions.height}
      className={`rounded-lg ${className}`}
      sizes={getCardImageSizes()}
      quality={90}
    />
  );
}

/**
 * Card image as background (for hover effects, etc.)
 */
export function CardImageBackground({
  cardNumber,
  cardType,
  className = "",
  children,
}: {
  cardNumber: string;
  cardType?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const imagePath = getCardImagePath(cardNumber, 'webp', cardType);

  return (
    <div
      className={`bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url(${imagePath})` }}
    >
      {children}
    </div>
  );
}
