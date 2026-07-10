import type { NextPage } from "next";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Deck } from "../../components/ui/deck";
import { IDeck } from "../../interfaces/app.interface";
import { IDeckListProps } from "../../interfaces/page.interface";
import prisma, { DECK_CARD_LIST_RELATIONS } from "../../lib/prisma";

const Decks: NextPage<IDeckListProps> = ({ decks, count }) => {
  const { status } = useSession();
  const [paginatedDecks, setPaginatedDecks] = useState<IDeck[]>(decks);
  const [currentCount, setCurrentCount] = useState(decks.length);

  const loadMore = () => {
    if (currentCount < count - 20) {
      setCurrentCount(currentCount + 20);
    } else {
      setCurrentCount(currentCount + (count - currentCount));
    }
  };

  useEffect(() => {
    const fetchDecks = async () => {
      try {
        const response = await fetch("/api/decks", {
          method: "POST",
          body: JSON.stringify({
            take: currentCount,
            orderBy: {
              createdAt: "desc",
            },
          }),
        });

        if (!response.ok) {
          window.bus.publish("alert", {
            type: "error",
            message: response.statusText,
          });
        }

        const { decks } = await response.json();
        setPaginatedDecks(decks);
      } catch (error) {
        window.bus.publish("alert", {
          type: "error",
          message: error,
        });
      }
    };

    fetchDecks();
  }, [currentCount]);

  return (
    <>
      <section className="min-h-96 py-10 flex items-center justify-center">
        <div className="text-center">
          <h1 className="w-full mx-auto text-5xl sm:text-7xl font-bold">
            Curated card decks, built by the&nbsp;
            <span className="text-primary">community</span>.
          </h1>
          <p className="sm:w-1/2 w-full pt-4 pb-8 mx-auto">
            Decks allow for you to group cards together so that they can be used
            in a game in a custom app or as a way to show off your collection.
          </p>
          {status === "authenticated" && (
            <Link href="/deck-builder" className="bg-primary font-semibold text-white py-2 px-4 rounded hover:opacity-80">
              New Deck
            </Link>
          )}
        </div>
      </section>
      <section>
        <div className="flex justify-start items-center flex-col sm:flex-row w-full">
          <span className="text-cs-ghost font-bold text-lg  ml-2">
            Showing {currentCount} of {count}
          </span>
        </div>
        <div className="pb-8 grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 gap-4">
          {paginatedDecks.map((deck) => (
            <Deck deck={deck} key={deck.id} />
          ))}
        </div>
        {currentCount < count && (
          <div className="py-8 flex items-center justify-center">
            <button
              className="bg-primary font-semibold text-white py-2 px-4 rounded hover:opacity-80 disabled:bg-cs-surface disabled:cursor-not-allowed"
              type="button"
              onClick={loadMore}
              disabled={currentCount - count == 0}
              aria-disabled={currentCount - count == 0}
            >
              Show more
            </button>
          </div>
        )}
      </section>
    </>
  );
};

export default Decks;

export async function getServerSideProps() {
  const [decks, count] = await Promise.all([
    prisma.deck.findMany({
      where: { user: { id: { not: '' } } },
      include: {
        user: { select: { name: true, image: true } },
        deckCards: { include: DECK_CARD_LIST_RELATIONS },
        _count: { select: { deckCards: true } },
      },
      take: 20,
      orderBy: { createdAt: "desc" },
    }),
    prisma.deck.count(),
  ]);

  return {
    props: { decks: JSON.parse(JSON.stringify(decks)), count },
  };
}
