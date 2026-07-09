import { IExtra } from '../interfaces/app.interface';

export interface RequiredExtra {
  extra: IExtra;
  quantity: number;
}

const BASE_CARD_NUMBERS = [
  'X1', 'X3', 'X4', 'X5', 'X6', 'X7', 'X10', 'X11', 'X13', 'X18', 'X19', 'X20',
];

export function computeRequiredExtras(
  cardNumbers: Set<string>,
  pilotRank: number,
  allExtras: IExtra[],
): RequiredExtra[] {
  const byNumber = new Map<string, IExtra>(allExtras.map(e => [e.cardNumber, e]));
  const result: RequiredExtra[] = [];

  const push = (cardNumber: string, quantity: number) => {
    const extra = byNumber.get(cardNumber);
    if (extra) result.push({ extra, quantity });
  };

  for (const cn of BASE_CARD_NUMBERS) push(cn, 1);
  push('X2', 2);
  push(`X14-${pilotRank}`, 1);

  if (cardNumbers.has('C052')) push('X15', 1);
  if (cardNumbers.has('C053')) push('X16', 1);
  if (cardNumbers.has('B055')) push('X9', 1);
  if (cardNumbers.has('C055')) push('X21', 1);
  if (cardNumbers.has('B182') || cardNumbers.has('C153')) push('X8', 1);

  return result;
}
