import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

interface LikeButtonProps {
  deckId: string;
  initialLikes: number;
  initialIsLiked?: boolean;
  onLikeChange?: (isLiked: boolean, newCount: number) => void;
}

const LikeButton: React.FC<LikeButtonProps> = ({
  deckId,
  initialLikes,
  initialIsLiked = false,
  onLikeChange,
}) => {
  const { data: session, status } = useSession();
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchLikeStatus = useCallback(async () => {
    try {
      const response = await fetch(`/api/decks/${deckId}/like`);
      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.isLiked);
      }
    } catch (error) {
      console.error('Error fetching like status:', error);
    }
  }, [deckId]);

  // Fetch like status when component mounts
  useEffect(() => {
    if (status === 'authenticated' && session) {
      fetchLikeStatus();
    }
  }, [status, session, fetchLikeStatus]);

  const handleLike = async () => {
    if (status === 'unauthenticated') {
      window.bus.publish('login:show', {});
      return;
    }

    if (isLoading) return;

    setIsLoading(true);
    setIsAnimating(true);

    try {
      const response = await fetch(`/api/decks/${deckId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.isLiked);
        setLikes(data.likes);

        if (onLikeChange) {
          onLikeChange(data.isLiked, data.likes);
        }
      } else {
        const error = await response.json();
        window.bus.publish('alert', { type: 'error', message: error.message || 'Failed to update like' });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      window.bus.publish('alert', { type: 'error', message: 'Failed to update like. Please try again.' });
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsAnimating(false), 600);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={isLoading || status === 'loading'}
      className={`
        inline-flex items-center gap-2 px-6 py-3 rounded font-bold
        transition-all duration-200 ease-in-out
        ${isLiked
          ? 'bg-pink-100 text-pink-600 hover:bg-pink-200'
          : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
        }
        ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2
      `}
      aria-label={isLiked ? 'Unlike deck' : 'Like deck'}
    >
      {/* Heart Icon */}
      <svg
        className={`
          w-5 h-5 transition-transform duration-300
          ${isAnimating ? 'scale-125' : 'scale-100'}
          ${isLiked ? 'fill-current' : 'fill-none stroke-current'}
        `}
        viewBox="0 0 24 24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>

      {/* Like Count */}
      <span className="text-sm font-semibold">
        {likes}
      </span>

      {/* Animated Particles (when liked) */}
      {isAnimating && isLiked && (
        <>
          <span className="absolute animate-ping-slow opacity-75">
            <svg className="w-3 h-3 fill-pink-400" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
            </svg>
          </span>
        </>
      )}
    </button>
  );
};

export default LikeButton;
