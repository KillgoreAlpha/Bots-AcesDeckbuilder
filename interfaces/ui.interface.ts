import { IDeck } from "./app.interface";

export interface IDeckProps {
  deck: IDeck;
  handleDelete?: (id: string) => void;
}
