// Bots and Aces Card Types
//
// Fields every card type carries regardless of type — extend this instead of
// repeating id/cardNumber/cardName/imagePath/createdAt/updatedAt on each one,
// so adding a new universal field (e.g. a future `rarity`) is one edit here
// instead of six.
export interface ICardBase {
  id: number;
  cardNumber: string;
  cardName: string;
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWeapon extends ICardBase {
  buildPoint?: number;
  attribute?: string;
  type?: string;
  minRange?: string;
  maxRange?: string;
  additionalType?: string;
  baseWeapon?: string;
  class1?: string;
  class2?: string;
  class3?: string;
  additionalClass?: string;
  modifier?: string;
  defaultQty?: number;
  damage?: number;
  durability?: number;
  durabilityDamage?: number;
  effectKeyword?: string;
}

export interface IAttack extends ICardBase {
  cost?: number;
  baseWeapon?: string;
  attribute?: string;
  type1?: string;
  type2?: string;
  minRange?: string;
  maxRange?: string;
  primaryDamage?: number;
  secondaryDamage?: number;
  modifier?: string;
  attackType?: string;
  durabilityDamage?: number;
  timing?: string;
  rank?: string;
  effect?: string;
}

export interface ISubSystem extends ICardBase {
  cost?: number;
  type?: string;
  modifier?: string;
  durability?: number;
  requirement?: string;
  grantAmmo?: string;
  grantAmmoQty?: number;
  uptime?: string;
  effect?: string;
}

export interface ISkill extends ICardBase {
  cost?: number;
  rank?: string;
  type?: string;
  timing?: string;
  effect?: string;
}

export interface ITerrain extends ICardBase {
  tileAllotment?: number;
  effect?: string;
}

export interface IExtra extends ICardBase {
  type?: string;
  deck?: string;
  durability?: number;
  cost?: number;
  doubleSided?: boolean;
  effect?: string;
}

// Union type for all card types
export type ICard = IWeapon | IAttack | ISubSystem | ISkill | ITerrain | IExtra;

// Card with type discriminator
export interface ICardWithType {
  cardType: 'weapon' | 'attack' | 'sub_system' | 'skill' | 'terrain' | 'extra';
  card: ICard;
}

export interface IUser {
  name: string;
  image: string;
}

export interface IAlert {
  uid: string;
  type: string;
  message: string;
}

export interface IDeckCard {
  id: number;
  deckId: string;
  cardType: string;
  cardId: number;
  cardNumber: string;
  quantity: number;
  isSideboard: boolean;
  position?: number;
  notes?: string;
  addedAt: Date;
  // Polymorphic card relations — mirrors lib/prisma.ts's DECK_CARD_RELATIONS
  weapon?: IWeapon;
  attack?: IAttack;
  subSystem?: ISubSystem;
  skill?: ISkill;
  terrain?: ITerrain;
  extra?: IExtra;
}

export interface IDeck {
  id: string;
  title: string;
  description?: string;
  format?: string;
  pilotRank: number;
  buildPoints: number;
  isPublic: boolean;
  isLegal: boolean;
  totalCards: number;
  totalBuildPoints: number;
  views: number;
  likes: number;
  coverImage?: string | null;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  user: IUser;
  deckCards?: IDeckCard[];
  _count?: {
    deckCards: number;
  };
}

export interface LoadoutCardState {
  id?: number;
  cardType: 'weapon' | 'sub_system';
  cardId: number;
  quantity: number;
  card: IWeapon | ISubSystem;
}

export interface SupportUnitSlotState {
  id?: number;
  cardNumber: string;   // support unit card's cardNumber — stable across deck saves
  slotIndex: number;    // 0-based copy index
  loadout: LoadoutCardState[];
  systemAssignments?: string[];  // weapon system IDs assigned as a whole to this slot
}

export interface WeaponSystem {
  id: string;
  name: string;
  type: 'compound' | 'variable';
  primaryWeaponId: number;
  subWeaponIds: number[];
  nestedCompoundIds?: string[];  // compound system IDs that serve as slots in this variable system
}