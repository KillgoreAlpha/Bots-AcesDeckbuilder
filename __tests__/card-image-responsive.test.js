/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render } from '@testing-library/react';
import CardImage from '../components/ui/CardImage';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, width, height, style, className }) => (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      style={style}
      className={className}
      data-testid="card-img"
    />
  ),
}));

describe('CardImage fixed-size mode (no w-full)', () => {
  it('applies fixed inline width/height to the wrapper', () => {
    const { container } = render(<CardImage cardNumber="W001" size="card" />);
    expect(container.firstChild.style.width).toBe('300px');
    expect(container.firstChild.style.height).toBe('420px');
  });

  it('does not apply responsive style to the img', () => {
    const { getByTestId } = render(<CardImage cardNumber="W001" size="card" />);
    expect(getByTestId('card-img').style.width).not.toBe('100%');
  });
});

describe('CardImage responsive mode (w-full className)', () => {
  it('does not apply a fixed pixel width to the wrapper', () => {
    const { container } = render(
      <CardImage cardNumber="W001" size="card" className="w-full" />
    );
    expect(container.firstChild.style.width).not.toBe('300px');
  });

  it('applies width:100% and height:auto to the img element', () => {
    const { getByTestId } = render(
      <CardImage cardNumber="W001" size="card" className="w-full" />
    );
    const img = getByTestId('card-img');
    expect(img.style.width).toBe('100%');
    expect(img.style.height).toBe('auto');
  });

  it('preserves aspect ratio on the wrapper so the skeleton has height', () => {
    const { container } = render(
      <CardImage cardNumber="W001" size="card" className="w-full" />
    );
    // aspectRatio set so the loading skeleton fills the wrapper
    expect(container.firstChild.style.aspectRatio).toBe('300 / 420');
  });
});
