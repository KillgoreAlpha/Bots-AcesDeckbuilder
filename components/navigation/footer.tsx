import { FunctionComponent } from "react";
import Link from "next/link";

export const Footer: FunctionComponent = () => {
  const date = new Date().getFullYear();
  
  return (
    <footer className="bg-cs-surface text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="text-lg font-bold mb-4">Bots and Aces</h3>
            <p className="text-cs-dim text-sm">
              The premier deck builder for the tactical mech combat card game. 
              Build, validate, and share your competitive decks.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/deck-builder" className="text-cs-dim hover:text-white transition-colors">Deck Builder</Link>
              </li>
              <li>
                <Link href="/search?mode=cards" className="text-cs-dim hover:text-white transition-colors">Card Library</Link>
              </li>
              <li>
                <Link href="/search?mode=decks" className="text-cs-dim hover:text-white transition-colors">Browse Decks</Link>
              </li>
              <li>
                <Link href="/about" className="text-cs-dim hover:text-white transition-colors">About</Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-bold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/Bots_and_Aces_Rulebook.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cs-dim hover:text-white transition-colors"
                >
                  Official Rulebook (PDF)
                </a>
              </li>
              <li>
                <a
                  href="/stl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cs-dim hover:text-white transition-colors"
                >
                  Game Tile STL Files
                </a>
              </li>
              <li>
                <a
                  href="https://discord.gg/Za6ttTw6A3"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cs-dim hover:text-white transition-colors"
                >
                  Join Our Discord
                </a>
              </li>
              <li>
                <a
                  href="https://steamcommunity.com/sharedfiles/filedetails/?id=2561734753"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cs-dim hover:text-white transition-colors"
                >
                  Play on Tabletop Simulator
                </a>
              </li>
              <li>
                <a
                  href="https://www.kickstarter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cs-dim hover:text-white transition-colors"
                >
                  Back Us on Kickstarter
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-cs-border pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-cs-dim">
            <p className="mb-4 md:mb-0">
              &copy; {date} Bots and Aces Deckbuilder. Circuit Board Games.
            </p>
            <p>
              v1.0.0
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
