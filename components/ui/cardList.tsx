import { FunctionComponent } from "react";
import { ICardListProps } from "../../interfaces/ui.interface";
import { BotsAndAcesCard } from "./BotsAndAcesCard";
import { DeckSave } from "./deckSave";

export const CardList: FunctionComponent<ICardListProps> = ({
  cards,
  filterDelete,
}) => {
  const handleDelete = async (cardType: string, cardId: number) => {
    try {
      // Delete endpoint uses cardType and cardId
      const response = await fetch(`/api/cards/${cardId}?type=${cardType}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ msg: response.statusText }));
        window.bus.publish("alert", {
          type: "error",
          message: errorData.msg || errorData.message || "Failed to delete card",
        });
        return;
      }

      window.bus.publish("alert", {
        type: "success",
        message: "Your card has been deleted",
      });

      filterDelete?.(cardId);
    } catch (error) {
      window.bus.publish("alert", {
        type: "error",
        message: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  const handleAddToDeck = async (cardType: string, cardId: number, cardNumber: string) => {
    // TODO: Implement add to deck functionality for polymorphic cards
    // This will require deck context or state management
    console.log('Add to deck:', { cardType, cardId, cardNumber });
    
    window.bus.publish("alert", {
      type: "success",
      message: `Added ${cardNumber} to deck (feature in development)`,
    });
  };

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 gap-4">
        {cards && cards.length > 0 ? (
          cards.map((cardWithType, index) => (
            <BotsAndAcesCard
              key={`${cardWithType.cardType}-${cardWithType.card.id}-${index}`}
              cardWithType={cardWithType}
              handleDelete={handleDelete}
              handleAddToDeck={handleAddToDeck}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-cs-dim">
            No cards found
          </div>
        )}
      </section>
      <DeckSave />
    </>
  );
};
