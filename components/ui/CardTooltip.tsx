import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import CardImage from './CardImage';

const TOOLTIP_WIDTH = 300;   // CardImage card width
const TOOLTIP_HEIGHT = 420;  // CardImage card height
const OFFSET = 20;

export interface TooltipCard {
  cardNumber: string;
  cardType: string;
  cardName?: string;
}

interface CardTooltipContextValue {
  showTooltip: (card: TooltipCard) => void;
  hideTooltip: () => void;
}

const CardTooltipContext = createContext<CardTooltipContextValue>({
  showTooltip: () => {},
  hideTooltip: () => {},
});

export function CardTooltipProvider({ children }: { children: React.ReactNode }) {
  const [activeCard, setActiveCard] = useState<TooltipCard | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e: MouseEvent) => setPosition({ x: e.clientX, y: e.clientY });
    document.addEventListener('mousemove', handler);
    return () => document.removeEventListener('mousemove', handler);
  }, []);

  const showTooltip = useCallback((card: TooltipCard) => setActiveCard(card), []);
  const hideTooltip = useCallback(() => setActiveCard(null), []);

  const contextValue = useMemo(
    () => ({ showTooltip, hideTooltip }),
    [showTooltip, hideTooltip]
  );

  return (
    <CardTooltipContext.Provider value={contextValue}>
      {children}
      {activeCard && (
        <div
          style={{
            position: 'fixed',
            left: Math.min(position.x + OFFSET, window.innerWidth - TOOLTIP_WIDTH - OFFSET),
            top: Math.min(position.y + OFFSET, window.innerHeight - TOOLTIP_HEIGHT - OFFSET),
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        >
          <CardImage
            cardNumber={activeCard.cardNumber}
            cardType={activeCard.cardType}
            cardName={activeCard.cardName}
            size="card"
          />
        </div>
      )}
    </CardTooltipContext.Provider>
  );
}

export function useCardTooltip(): CardTooltipContextValue {
  return useContext(CardTooltipContext);
}
