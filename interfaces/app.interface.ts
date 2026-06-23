import { Session } from "next-auth";

// Bots and Aces Card Types
export interface IWeapon {
  id: number;
  cardNumber: string;
  cardName: string;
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
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAttack {
  id: number;
  cardNumber: string;
  cardName: string;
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
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubSystem {
  id: number;
  cardNumber: string;
  cardName: string;
  cost?: number;
  type?: string;
  modifier?: string;
  durability?: number;
  requirement?: string;
  grantAmmo?: string;
  grantAmmoQty?: number;
  uptime?: string;
  effect?: string;
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISkill {
  id: number;
  cardNumber: string;
  cardName: string;
  cost?: number;
  rank?: string;
  type?: string;
  timing?: string;
  effect?: string;
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITerrain {
  id: number;
  cardNumber: string;
  cardName: string;
  tileAllotment?: number;
  effect?: string;
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExtra {
  id: number;
  cardNumber: string;
  cardName: string;
  type?: string;
  deck?: string;
  durability?: number;
  cost?: number;
  doubleSided?: boolean;
  effect?: string;
  imagePath?: string;
  createdAt: Date;
  updatedAt: Date;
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
  // Polymorphic card relations
  weapon?: IWeapon;
  attack?: IAttack;
  subSystem?: ISubSystem;
  skill?: ISkill;
  terrain?: ITerrain;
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

export interface appSession extends Session {
  id: string;
}

// Deck Building Rules and Validation
export interface IDeckBuildingRules {
  maxBuildPoints: number;
  minDeckSize?: number;
  maxDeckSize?: number;
  maxCopiesPerCard: number;
  allowSideboard: boolean;
  maxSideboardSize?: number;
}

export interface IDeckValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  buildPoints: {
    current: number;
    maximum: number;
    remaining: number;
  };
  cardCount: {
    main: number;
    sideboard: number;
    total: number;
  };
}

export interface ICanAddCardResult {
  canAdd: boolean;
  reason?: string;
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