import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FunctionComponent, useEffect, useRef, useState } from "react";

export const Header: FunctionComponent = () => {
  const [isUserMenuExpanded, setIsUserMenuExpanded] = useState(false);
  const [isMobileMenuExpanded, setIsMobileMenuExpanded] = useState(false);
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [bugDescription, setBugDescription] = useState("");
  const [bugSubmitting, setBugSubmitting] = useState(false);
  const [bugStatus, setBugStatus] = useState<"idle" | "success" | "error">("idle");
  const bugTextareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: session, status } = useSession();
  const router = useRouter();

  const userImage =
    (session?.user?.image as string) ??
    `https://api.dicebear.com/9.x/adventurer/svg?seed=${session?.user?.id}`;

  useEffect(() => {
    // Close open menu's when clicked outside
    const handleOutsideClick = (e: Event) => {
      const mobileMenu = document.getElementById(
        "mobile_menu"
      ) as HTMLButtonElement;
      const profileMenu = document.getElementById(
        "profile_menu"
      ) as HTMLButtonElement;

      if (mobileMenu) {
        if (!mobileMenu?.contains(e?.target as HTMLElement)) {
          setIsMobileMenuExpanded(false);
        }
      }

      if (profileMenu) {
        if (!profileMenu?.contains(e?.target as HTMLElement)) {
          setIsUserMenuExpanded(false);
        }
      }
    };

    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const openBugModal = () => {
    setBugDescription("");
    setBugStatus("idle");
    setIsBugModalOpen(true);
    setTimeout(() => bugTextareaRef.current?.focus(), 50);
  };

  const submitBug = async () => {
    if (!bugDescription.trim()) return;
    setBugSubmitting(true);
    setBugStatus("idle");
    try {
      const res = await fetch("/api/bugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: bugDescription }),
      });
      if (res.ok) {
        setBugStatus("success");
        setTimeout(() => setIsBugModalOpen(false), 1500);
      } else {
        setBugStatus("error");
      }
    } catch {
      setBugStatus("error");
    } finally {
      setBugSubmitting(false);
    }
  };

  return (
    <>
    {isBugModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50" onClick={() => setIsBugModalOpen(false)} />
        <div className="relative bg-cs-surface rounded-lg shadow-xl w-full max-w-md p-6">
          <h2 className="text-lg font-bold mb-1">Submit a Bug Report</h2>
          <p className="text-sm text-cs-dim mb-4">Describe what went wrong. We&apos;ll look into it.</p>
          <textarea
            ref={bugTextareaRef}
            value={bugDescription}
            onChange={(e) => setBugDescription(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Describe the bug..."
            className="w-full border border-cs-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
          <div className="flex items-center justify-between mt-1 mb-4">
            <span className="text-xs text-cs-dim">{bugDescription.length}/2000</span>
            {bugStatus === "success" && <span className="text-xs text-green-600">Submitted! Thank you.</span>}
            {bugStatus === "error" && <span className="text-xs text-red-600">Submission failed. Try again.</span>}
          </div>
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setIsBugModalOpen(false)}
              className="px-4 py-2 text-sm text-cs-ghost hover:text-cs-fg"
            >
              Cancel
            </button>
            <button
              onClick={submitBug}
              disabled={bugSubmitting || !bugDescription.trim()}
              className="px-4 py-2 text-sm bg-primary text-white rounded hover:opacity-80 disabled:opacity-50"
            >
              {bugSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </div>
    )}
    <header>
      <nav className="bg-cs-deep relative z-10">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-16">
            <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
              <button
                id="mobile_menu"
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-cs-dim hover:text-white hover:bg-cs-raised focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
                aria-controls="mobile-menu"
                aria-expanded={isMobileMenuExpanded ? true : false}
                onClick={() => setIsMobileMenuExpanded(!isMobileMenuExpanded)}
              >
                <span className="sr-only">Open main menu</span>
                {!isMobileMenuExpanded ? (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                ) : (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center sm:items-stretch sm:justify-start">
              <div className="shrink-0 sm:flex items-center hidden">
                <Link href="/" className="text-xl text-white font-bold pt-2">
                    Bots &amp; Aces
                </Link>
              </div>
              <div className="hidden sm:block sm:ml-2 sm:pt-2">
                <div className="flex space-x-4 items-center h-full">
                  <Link href="/about"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/about" ? "page" : "false"
                      }
                    >
                      About
                  </Link>
                  <Link href="/search"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/search" ? "page" : "false"
                      }
                    >
                      Search
                  </Link>
                  <Link href="/deck-builder"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/deck-builder" ? "page" : "false"
                      }
                    >
                      Deck Builder
                  </Link>
                  <Link href="/analytics"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/analytics" ? "page" : "false"
                      }
                    >
                      Analytics
                  </Link>
                  <Link href="/activity"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/activity" ? "page" : "false"
                      }
                    >
                      Activity
                  </Link>
                  <Link href="/compare"
                      className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      aria-current={
                        router.pathname === "/compare" ? "page" : "false"
                      }
                    >
                      Compare
                  </Link>
                </div>
              </div>
            </div>
            <div className="absolute inset-y-0 right-0 flex items-center gap-2 pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
              <button
                onClick={openBugModal}
                className="text-cs-ghost hover:text-white text-sm px-3 py-1 rounded border border-cs-border hover:border-cs-border transition-colors hidden sm:block"
                title="Submit a bug report"
              >
                Report Bug
              </button>
              <div className="ml-1 relative">
                {status === "unauthenticated" && (
                  <Link href={`/auth/signin?callbackUrl=${encodeURIComponent(router.asPath)}`} className="bg-primary font-semibold text-white text-base py-2 px-4 rounded hover:opacity-80">
                      Sign in
                  </Link>
                )}
                {status === "authenticated" && (
                  <>
                    <div>
                      <button
                        id="profile_menu"
                        type="button"
                        className="bg-cs-surface flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-cs-deep focus:ring-primary overflow-hidden w-10 h-10"
                        aria-expanded={isUserMenuExpanded ? true : false}
                        aria-haspopup="true"
                        onClick={() =>
                          setIsUserMenuExpanded(!isUserMenuExpanded)
                        }
                      >
                        <span className="sr-only">Open user menu</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={userImage}
                          alt={`${session?.user?.name} Profile Picture`}
                          className="w-10 h-10 object-cover"
                        />
                      </button>
                    </div>
                    {isUserMenuExpanded && (
                      <div
                        className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-cs-panel ring-1 ring-white/5 focus:outline-none"
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="user-menu-button"
                        tabIndex={-1}
                        id="user-menu"
                      >
                        <Link href="/my-decks" className="block px-4 py-2 text-sm text-cs-ghost">
                            My Decks
                        </Link>
                        <Link href="/account" className="block px-4 py-2 text-sm text-cs-ghost">
                            Account Management
                        </Link>
                        {session?.user?.isAdmin && (
                          <Link href="/admin" className="block px-4 py-2 text-sm text-cs-gold-warm font-medium">
                              Admin Panel
                          </Link>
                        )}
                        <button
                          className="block px-4 py-2 text-sm text-cs-ghost"
                          role="menuitem"
                          tabIndex={-1}
                          onClick={() => { window.location.href = '/api/auth/force-signout'; }}
                        >
                          Log Out
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        {isMobileMenuExpanded && (
          <div className="sm:hidden" id="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link href="/about"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/about" ? "page" : "false"}
                >
                  About
              </Link>
              <Link href="/search"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/search" ? "page" : "false"}
                >
                  Search
              </Link>
              <Link href="/deck-builder"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/deck-builder" ? "page" : "false"}
                >
                  Deck Builder
              </Link>
              <Link href="/analytics"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/analytics" ? "page" : "false"}
                >
                  Analytics
              </Link>
              <Link href="/activity"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/activity" ? "page" : "false"}
                >
                  Activity
              </Link>
              <Link href="/compare"
                  className="text-cs-ghost hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  aria-current={router.pathname === "/compare" ? "page" : "false"}
                >
                  Compare
              </Link>
              <button
                onClick={openBugModal}
                className="text-cs-ghost hover:text-white block w-full text-left px-3 py-2 rounded-md text-base font-medium"
              >
                Report Bug
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
    </>
  );
};
