import { IDeck } from "./app.interface";

export interface IHomeProps {
    decks: IDeck[]
}

export interface IDeckListProps {
  decks: IDeck[];
  count: number;
}

export interface IDeckListingPageProps {
    deck: IDeck;
}

export interface IUserDeckProps {
  decks: IDeck[];
}