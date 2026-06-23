import type { NextPage } from "next";
import Link from "next/link";
import { Deck } from "../components/ui/deck";
import { IDeck } from "../interfaces/app.interface";
import { IHomeProps } from "../interfaces/page.interface";
import prisma from "../lib/prisma";

const Home: NextPage<IHomeProps> = ({ decks }) => {
  return (
    <>
      {/* Hero Section */}
      <section className="min-h-96 py-10 flex items-center justify-center bg-gradient-to-b from-cs-deep to-cs-surface">
        <div className="text-center px-4">
          <h1 className="sm:w-3/4 w-full mx-auto text-5xl sm:text-7xl font-bold text-white">
            Build Your Ultimate <span className="text-primary">Bot Battle</span> Deck
          </h1>
          <p className="sm:w-2/3 w-full pt-4 pb-8 mx-auto text-cs-ghost text-lg">
            The premier deck builder for <strong>Bots and Aces</strong> - the tactical mech combat card game. 
            Create competitive decks with real-time validation, track your 750 Build Point budget, 
            and share your strategies with the community.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/deck-builder" className="bg-primary font-semibold text-white py-3 px-6 rounded-lg hover:opacity-90 transition-opacity text-lg">
              Start Building
            </Link>
            <Link href="/decks" className="bg-cs-raised font-semibold text-white py-3 px-6 rounded-lg hover:bg-cs-muted transition-colors text-lg">
              Browse Decks
            </Link>
            <Link href="/about" className="bg-transparent border-2 border-primary font-semibold text-primary py-3 px-6 rounded-lg hover:bg-primary hover:text-white transition-all text-lg">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="cs-stripe py-16 px-4 bg-cs-panel">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Why Use Our Deck Builder?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-cs-panel rounded-lg">
              <div className="text-5xl mb-4">✓</div>
              <h3 className="text-xl font-bold mb-2">Real-Time Validation</h3>
              <p className="text-cs-ghost">
                Instant feedback on deck legality with 12+ official game rules enforced automatically
              </p>
            </div>
            <div className="text-center p-6 bg-cs-panel rounded-lg">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">750 BP System</h3>
              <p className="text-cs-ghost">
                Track your Build Point budget across all 5 card types with visual indicators
              </p>
            </div>
            <div className="text-center p-6 bg-cs-panel rounded-lg">
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="text-xl font-bold mb-2">Copy Limits</h3>
              <p className="text-cs-ghost">
                Automatic enforcement of 1x Terrain, 3x Ace cards, and 4x standard card limits
              </p>
            </div>
            <div className="text-center p-6 bg-cs-panel rounded-lg">
              <div className="text-5xl mb-4">📤</div>
              <h3 className="text-xl font-bold mb-2">Export Ready</h3>
              <p className="text-cs-ghost">
                Export your decks for printing or sharing with tournament-ready formats
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Card Types Section */}
      <section className="py-16 px-4 bg-cs-panel">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Five Card Types</h2>
          <p className="text-center text-cs-ghost mb-12 max-w-2xl mx-auto">
            Build your Bot from Weapons, Attacks, Sub-Systems, Skills, and Terrain cards
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            <div className="bg-cs-surface p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold mb-2 text-cs-blue">🔫 Weapons</h3>
              <p className="text-sm text-cs-ghost">Your Bot&apos;s arsenal - required for attack cards</p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold mb-2 text-red-600">⚔️ Attacks</h3>
              <p className="text-sm text-cs-ghost">Combat actions using equipped weapons</p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold mb-2 text-purple-600">⚙️ Sub-Systems</h3>
              <p className="text-sm text-cs-ghost">Passive abilities and tactical upgrades</p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold mb-2 text-green-600">🎓 Skills</h3>
              <p className="text-sm text-cs-ghost">Pilot techniques based on rank level</p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold mb-2 text-amber-600">🗺️ Terrain</h3>
              <p className="text-sm text-cs-ghost">Battlefield modifier (1 required)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Created Decks Section */}
      <section className="py-16 px-4 bg-cs-panel">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Recently Created Decks</h2>
          <p className="text-center text-cs-ghost mb-8">
            See what the community is building
          </p>
          {decks.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {decks.map((deck) => (
                  <Deck key={deck.id} deck={deck as IDeck} />
                ))}
              </div>
              <div className="flex justify-center items-center py-8">
                <Link href="/decks" className="bg-primary font-semibold text-white py-3 px-6 rounded-lg hover:opacity-90 transition-opacity">
                  Browse All Decks
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-cs-dim mb-4">No decks created yet. Be the first!</p>
              <Link href="/deck-builder" className="bg-primary font-semibold text-white py-2 px-4 rounded hover:opacity-80">
                Create a Deck
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 px-4 bg-gradient-to-b from-cs-surface to-cs-deep text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Dominate the Arena?</h2>
          <p className="text-xl text-cs-ghost mb-8">
            Join the Bots and Aces community and create your winning strategy today
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/deck-builder" className="bg-primary font-semibold text-white py-3 px-8 rounded-lg hover:opacity-90 transition-opacity text-lg">
              Create Your Deck
            </Link>
            <Link href="/decks" className="bg-transparent border-2 border-white font-semibold text-white py-3 px-8 rounded-lg hover:bg-cs-surface hover:text-cs-fg transition-all text-lg">
              Browse Community Decks
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

export async function getServerSideProps() {
  try {
    const decks = await prisma.deck.findMany({
      where: { isPublic: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        isLegal: true,
        isPublic: true,
        totalBuildPoints: true,
        totalCards: true,
        pilotRank: true,
        coverImage: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
        buildPoints: true,
        views: true,
        likes: true,
        user: {
          select: { name: true, image: true },
        },
      },
    });

    return {
      props: { decks: JSON.parse(JSON.stringify(decks)) },
    };
  } catch (error) {
    console.error("Error fetching decks:", error);
    return {
      props: { decks: [] },
    };
  }
}
