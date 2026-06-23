import { ICard, IDeck, ICardWithType } from "./app.interface";

export interface ICardListProps {
  cards: ICardWithType[];
  filterDelete?: (id: number) => any;
}

export interface ICardProps {
  card: any; // Changed from ICard to any - legacy OpenDeck.io component uses different properties
  handleDelete?: (id: number) => void;
}

export interface IDeckProps {
  deck: IDeck;
  handleDelete?: (id: string) => void;
}
