export function getSubtypeTags(cardType: string, card: Record<string, any>): string[] {
  switch (cardType) {
    case 'attack':
      return [card.attackType].filter(Boolean);
    case 'weapon':
      return [card.additionalType, card.modifier].filter(Boolean);
    case 'sub_system':
      return [card.type, card.modifier, card.requirement].filter(Boolean);
    case 'skill':
      return [card.timing].filter(Boolean);
    default:
      return [];
  }
}

export function getSubtypeTagStyle(tag: string): { background: string; color: string } | null {
  const styles: Record<string, { background: string; color: string }> = {
    'Standard Attack':      { background: 'linear-gradient(to bottom, #C0C0C0, #00CED1)', color: '#111' },
    'Special Attack':       { background: 'linear-gradient(to bottom, #FF4500, #C0C0C0, #FF00FF)', color: '#fff' },
    'Special Attack Skill': { background: '#7FFF00', color: '#111' },
    'Ace Special Attack':   { background: 'linear-gradient(to bottom, #DC143C, #FFD700, #228B22)', color: '#fff' },
    'Bit':                  { background: '#800020', color: '#fff' },
    'Funnel':               { background: '#800020', color: '#fff' },
    'Ammo':                 { background: 'linear-gradient(to bottom, #FFA500, #CC3300)', color: '#fff' },
    'Psyco':                { background: '#CC00CC', color: '#fff' },
    'Support Unit':         { background: '#CD7F32', color: '#fff' },
    'Support Unit Core':    { background: '#DC143C', color: '#fff' },
    'Overdrive':            { background: '#FFD700', color: '#111' },
    'Mode':                 { background: 'linear-gradient(to bottom, #1E40AF, #DC2626)', color: '#fff' },
    'Frame':                { background: '#4A4A55', color: '#fff' },
    'Sub-Frame':            { background: '#4A4A55', color: '#fff' },
    'Hazard':               { background: '#FEFCE8', color: '#111' },
    'Any Phase':            { background: '#16A34A', color: '#fff' },
    'Standby Phase':        { background: '#EAB308', color: '#111' },
    'Action Phase':         { background: '#DC2626', color: '#fff' },
    'Movement Phase':       { background: '#93C5FD', color: '#111' },
    'Your Action Phase':    { background: '#DC2626', color: '#fff' },
  };
  return styles[tag] ?? null;
}
