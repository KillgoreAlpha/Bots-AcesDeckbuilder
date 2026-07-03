import { NextPage } from "next";
import { getToken } from "next-auth/jwt";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Deck } from "../components/ui/deck";
import { IUserDeckProps } from "../interfaces/page.interface";

const Decks: NextPage<IUserDeckProps> = ({ decks }) => {
  const router = useRouter();
  const [filteredDecks, setFilteredDecks] = useState(decks);
  const [showImport, setShowImport] = useState(false);
  const [importTab, setImportTab] = useState<'file' | 'url'>('file');
  const [importUrl, setImportUrl] = useState('');
  const [importFile, setImportFile] = useState<any>(null);
  const [importFileName, setImportFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        setImportFile(JSON.parse(ev.target?.result as string));
        setImportError(null);
      } catch {
        setImportError('Invalid JSON file');
        setImportFile(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setIsImporting(true);
    setImportError(null);

    const body = importTab === 'url'
      ? { deckUrl: importUrl }
      : { deckData: importFile };

    try {
      const res = await fetch('/api/decks/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setImportError(data.message || 'Import failed');
        return;
      }

      router.push(`/deck-builder?deckId=${data.deckId}`);
    } catch {
      setImportError('An unexpected error occurred');
    } finally {
      setIsImporting(false);
    }
  };

  // Sync local state whenever getServerSideProps returns fresh data
  useEffect(() => {
    setFilteredDecks(decks);
  }, [decks]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/decks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        console.error(response);
        window.bus.publish("alert", {
          type: "error",
          message: response.statusText,
        });
        return;
      }

      window.bus.publish("alert", {
        type: "success",
        message: "Your deck has been removed!",
      });

      // Optimistically remove from list immediately
      setFilteredDecks((prev) => prev.filter((deck) => deck.id !== id));

      // Force a fresh getServerSideProps fetch to confirm server state
      router.replace(router.asPath);
    } catch (error) {
      window.bus.publish("alert", {
        type: "error",
        message: error,
      });
    }
  };

  return (
    <>
      <section className="min-h-96 py-10 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-5xl sm:text-7xl font-bold">
            Your <span className="text-primary">deck</span> collection.
          </h1>
          <p className="sm:w-1/2 w-full pt-4 pb-8 mx-auto">
            Build, manage, and share your Bots and Aces decks. Create new decks
            from scratch in the deck builder, or import an existing deck from a
            file or URL.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/deck-builder" prefetch={false} className="bg-primary font-semibold text-white py-2 px-4 rounded hover:opacity-80">
              New Deck
            </Link>
            <button
              onClick={() => { setShowImport(true); setImportError(null); }}
              className="bg-cs-raised font-semibold text-white py-2 px-4 rounded hover:opacity-80"
            >
              Import Deck
            </button>
          </div>
        </div>
      </section>
      <section>
        {filteredDecks.length ? (
          <div className="pb-8 grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 gap-4">
            {filteredDecks.map((deck) => (
              <Deck deck={deck} key={deck.id} handleDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <p className="bold text-xl text-center py-32">
            You haven&apos;t created any decks yet 🥲
          </p>
        )}
      </section>
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-cs-surface rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Import Deck</h2>
              <button
                onClick={() => setShowImport(false)}
                className="text-cs-dim hover:text-cs-fg text-xl font-bold"
              >
                ×
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => setImportTab('file')}
                className={`flex-1 py-2 text-sm font-medium ${importTab === 'file' ? 'border-b-2 border-primary text-primary' : 'text-cs-dim hover:text-cs-ghost'}`}
              >
                JSON File
              </button>
              <button
                onClick={() => setImportTab('url')}
                className={`flex-1 py-2 text-sm font-medium ${importTab === 'url' ? 'border-b-2 border-primary text-primary' : 'text-cs-dim hover:text-cs-ghost'}`}
              >
                Deck URL
              </button>
            </div>

            <div className="p-4 space-y-4">
              {importTab === 'file' ? (
                <div>
                  <label className="block text-sm font-medium text-cs-ghost mb-1">
                    Select a JSON file exported from this app
                  </label>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileSelect}
                    className="block w-full text-sm text-cs-dim file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:opacity-80"
                  />
                  {importFileName && !importError && (
                    <p className="text-sm text-green-600 mt-1">Ready: {importFileName}</p>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-cs-ghost mb-1">
                    Paste a deck URL (e.g. /decks/abc123)
                  </label>
                  <input
                    type="url"
                    value={importUrl}
                    onChange={(e) => setImportUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full border border-cs-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              )}

              {importError && (
                <p className="text-sm text-red-600">{importError}</p>
              )}

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowImport(false)}
                  className="px-4 py-2 text-sm bg-cs-raised rounded hover:bg-cs-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImport}
                  disabled={isImporting || (importTab === 'file' ? !importFile : !importUrl)}
                  className="px-4 py-2 text-sm bg-primary text-white rounded hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isImporting ? 'Importing...' : 'Import'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Decks;

export async function getServerSideProps(context: any) {
  const token = await getToken({ req: context.req, cookieName: 'next-auth.session-token' });

  if (!token?.id) {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }

  const { default: prisma, DECK_CARD_RELATIONS } = await import('../lib/prisma');
  const decks = await prisma.deck.findMany({
    where: { userId: token.id as string },
    include: {
      user: { select: { name: true, image: true } },
      deckCards: { include: DECK_CARD_RELATIONS },
      _count: { select: { deckCards: true } },
    },
    take: 20,
    orderBy: { createdAt: 'desc' },
  });

  return {
    props: { decks: JSON.parse(JSON.stringify(decks)) },
  };
}
