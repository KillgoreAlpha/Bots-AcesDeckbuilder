/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CardTooltipProvider, useCardTooltip } from '../components/ui/CardTooltip';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));

function Consumer({ card }) {
  const { showTooltip, hideTooltip } = useCardTooltip();
  return (
    <span data-testid="trigger" onMouseEnter={() => showTooltip(card)} onMouseLeave={hideTooltip}>
      hover me
    </span>
  );
}

describe('CardTooltipProvider', () => {
  const card = { cardNumber: 'W001', cardType: 'weapon', cardName: 'Beam Rifle' };

  test('renders tooltip image when showTooltip is called', () => {
    render(<CardTooltipProvider><Consumer card={card} /></CardTooltipProvider>);
    fireEvent.mouseEnter(screen.getByTestId('trigger'));
    expect(screen.getByAltText('Beam Rifle (W001)')).toBeInTheDocument();
  });

  test('removes tooltip when hideTooltip is called', () => {
    render(<CardTooltipProvider><Consumer card={card} /></CardTooltipProvider>);
    fireEvent.mouseEnter(screen.getByTestId('trigger'));
    fireEvent.mouseLeave(screen.getByTestId('trigger'));
    expect(screen.queryByAltText('Beam Rifle (W001)')).not.toBeInTheDocument();
  });

  test('tooltip container has pointerEvents none', () => {
    const { container } = render(<CardTooltipProvider><Consumer card={card} /></CardTooltipProvider>);
    fireEvent.mouseEnter(screen.getByTestId('trigger'));
    const tooltip = container.querySelector('[style*="pointer-events: none"]');
    expect(tooltip).not.toBeNull();
  });
});
