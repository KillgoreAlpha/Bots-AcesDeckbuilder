import { NextPage } from "next";
import Link from "next/link";

const About: NextPage = () => {
  return (
    <>
      {/* Hero Section */}
      <section className="min-h-96 py-10 flex items-center justify-center bg-gradient-to-b from-cs-deep to-cs-surface">
        <div className="text-center px-4">
          <h1 className="text-5xl sm:text-7xl font-bold text-white">
            About <span className="text-primary">Bots and Aces</span>
          </h1>
          <p className="sm:w-2/3 w-full pt-4 pb-8 mx-auto text-cs-ghost text-lg">
            The ultimate deck builder for the tactical mech combat card game
          </p>
        </div>
      </section>

      {/* What is Bots and Aces */}
      <section className="px-4 py-16 bg-cs-panel">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold mb-6">What is Bots and Aces?</h2>
          <p className="text-lg text-cs-ghost mb-4">
            <strong>Bots and Aces</strong> is a tactical mech combat card game where players build custom Bot decks
            to battle opponents in strategic arena combat. Each deck consists of Weapons, Attacks, Sub-Systems,
            Skills, and Terrain cards carefully balanced within a 750 Build Point budget.
          </p>
          <p className="text-lg text-cs-ghost mb-4">
            This deck builder helps you create competitive, tournament-legal decks with real-time validation
            against official game rules. Whether you&apos;re a casual player or tournament competitor, our tools
            ensure your deck is ready for battle.
          </p>
        </div>
      </section>

      {/* Deck Building Rules */}
      <section className="px-4 py-16 bg-cs-panel">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-8 text-center">Deck Building Rules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-cs-surface p-6 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold mb-4 text-primary">📏 Deck Size</h3>
              <ul className="space-y-2 text-cs-ghost">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Pilot Deck:</strong> Exactly 60 cards (Skills &amp; Attacks)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Weapons Deck:</strong> All purchased Weapons + status cards</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Both decks are kept separate during play</span>
                </li>
              </ul>
            </div>

            <div className="bg-cs-surface p-6 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold mb-4 text-primary">💰 Build Points</h3>
              <ul className="space-y-2 text-cs-ghost">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Maximum:</strong> 750 Build Points</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Spent on Weapons, Sub-Systems, and Pilot Levels</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Skills, Attacks, and Terrain cost 0 BP</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Pilot Levels cost 30 BP each (max level 10)</span>
                </li>
              </ul>
            </div>

            <div className="bg-cs-surface p-6 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold mb-4 text-primary">🃏 Copy Limits</h3>
              <ul className="space-y-2 text-cs-ghost">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Terrain:</strong> Exactly 1 (unique)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Skills &amp; Ace Special Attacks:</strong> Maximum 3 copies per name</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Sub-Systems:</strong> 1 copy each (Support Units, Addons, and Hazards excepted)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Standard Attacks:</strong> Unlimited copies</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong>Weapon Special Attacks:</strong> 1 copy per copy of the Signature Weapon purchased</span>
                </li>
              </ul>
            </div>

            <div className="bg-cs-surface p-6 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold mb-4 text-primary">⚖️ Requirements</h3>
              <ul className="space-y-2 text-cs-ghost">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Special Attacks require their Signature Weapon to be purchased</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Skills &amp; Ace Special Attacks consume Skill Ranks granted by your Pilot Level</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>Pilot Levels cost 30 BP each (max level 10)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span>A higher Skill Rank can satisfy a lower rank requirement</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Card Types */}
      <section className="px-4 py-16 bg-cs-panel">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-8 text-center">The Five Card Types</h2>
          
          <div className="space-y-8">
            <div className="border-l-4 border-cs-blue pl-6 py-4">
              <h3 className="text-2xl font-bold mb-2 text-cs-blue">🔫 Weapons</h3>
              <p className="text-cs-ghost mb-2">
                Your Bot&apos;s arsenal. Weapons are required to use Attack cards and form the foundation of your combat strategy.
              </p>
              <p className="text-sm text-cs-ghost">
                <strong>Goes in:</strong> Weapons Deck | <strong>BP Cost:</strong> Varies by weapon type
              </p>
            </div>

            <div className="border-l-4 border-red-500 pl-6 py-4">
              <h3 className="text-2xl font-bold mb-2 text-red-600">⚔️ Attacks</h3>
              <p className="text-cs-ghost mb-2">
                Combat actions that utilize your equipped weapons. Standard Attacks can be attached to any matching-attribute weapon. Special Attacks require their Signature Weapon to be purchased.
              </p>
              <p className="text-sm text-cs-ghost">
                <strong>Goes in:</strong> Pilot Deck | <strong>BP Cost:</strong> 0 (Special Attacks unlocked by weapon purchase or use Skill Ranks)
              </p>
            </div>

            <div className="border-l-4 border-purple-500 pl-6 py-4">
              <h3 className="text-2xl font-bold mb-2 text-purple-600">⚙️ Sub-Systems</h3>
              <p className="text-cs-ghost mb-2">
                Passive abilities, tactical upgrades, and persistent effects that modify your Bot&apos;s capabilities throughout the match.
              </p>
              <p className="text-sm text-cs-ghost">
                <strong>Goes in:</strong> Playing Field (face-up in front of you, not in a deck) | <strong>BP Cost:</strong> Varies by effect power
              </p>
            </div>

            <div className="border-l-4 border-green-500 pl-6 py-4">
              <h3 className="text-2xl font-bold mb-2 text-green-600">🎓 Skills</h3>
              <p className="text-cs-ghost mb-2">
                Special pilot techniques ranked S through D. Your Pilot Level determines how many Skill Ranks of each value you can use. Higher rank skills consume better rank slots.
              </p>
              <p className="text-sm text-cs-ghost">
                <strong>Goes in:</strong> Pilot Deck | <strong>BP Cost:</strong> 0 (consumes Skill Ranks instead)
              </p>
            </div>

            <div className="border-l-4 border-amber-500 pl-6 py-4">
              <h3 className="text-2xl font-bold mb-2 text-amber-600">🗺️ Terrain</h3>
              <p className="text-cs-ghost mb-2">
                Battlefield modifiers that affect both players. Each deck must contain exactly one unique Terrain card.
              </p>
              <p className="text-sm text-cs-ghost">
                <strong>Goes in:</strong> Separate (1 required) | <strong>BP Cost:</strong> Always 0 BP
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How the Builder Helps */}
      <section className="px-4 py-16 bg-cs-panel">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold mb-8 text-center">How the Deck Builder Helps</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">✓ Real-Time Validation</h3>
              <p className="text-cs-ghost">
                Instant feedback on deck legality with all official rules enforced automatically as you build.
              </p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">💰 Build Point Tracking</h3>
              <p className="text-cs-ghost">
                Visual progress bar showing your current BP usage out of the 750 maximum.
              </p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">🔢 Copy Limit Enforcement</h3>
              <p className="text-cs-ghost">
                Automatic prevention of adding too many copies of any card to your deck.
              </p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">🎯 Skill Rank Matching</h3>
              <p className="text-cs-ghost">
                Ensures all skill cards are appropriate for your chosen pilot rank level.
              </p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">🔗 Weapon Compatibility</h3>
              <p className="text-cs-ghost">
                Validates that all attack cards have their required base weapons in the deck.
              </p>
            </div>
            <div className="bg-cs-surface p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3 text-primary">📊 Deck Statistics</h3>
              <p className="text-cs-ghost">
                Detailed breakdown of your deck composition, showing Pilot vs Weapons deck distribution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Getting Started */}
      <section className="px-4 py-16 bg-cs-panel">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold mb-8 text-center">Getting Started</h2>
          <div className="space-y-6">
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">1</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Create an Account</h3>
                <p className="text-cs-ghost">Sign up to save your decks and access all features</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">2</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Choose Your Pilot Rank</h3>
                <p className="text-cs-ghost">Select your Pilot Level (1-10), which determines the Skill Ranks available to your deck</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">3</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Select Your Terrain</h3>
                <p className="text-cs-ghost">Pick your battlefield environment (exactly 1 required)</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">4</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Browse the Card Library</h3>
                <p className="text-cs-ghost">Search and filter through all available cards by type and attributes</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">5</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Build Your Deck</h3>
                <p className="text-cs-ghost">Add cards while watching real-time validation and BP tracking</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4 shrink-0">6</div>
              <div>
                <h3 className="text-xl font-bold mb-2">Export and Battle</h3>
                <p className="text-cs-ghost">Save your deck, export for printing, or share with the community</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-4 py-16 bg-gradient-to-b from-cs-surface to-cs-deep text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Build Your Bot?</h2>
          <p className="text-xl text-cs-ghost mb-8">
            Start creating your competitive deck with our powerful validation tools
          </p>
          <Link href="/deck-builder" className="inline-block bg-primary font-semibold text-white py-3 px-8 rounded-lg hover:opacity-90 transition-opacity text-lg">
            Launch Deck Builder
          </Link>
        </div>
      </section>
    </>
  );
};

export default About;
