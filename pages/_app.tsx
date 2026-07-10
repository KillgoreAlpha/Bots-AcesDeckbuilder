import "../styles/globals.css";
import "../lib/pubsub";
import { SessionProvider } from "next-auth/react";
import type { AppProps } from "next/app";
import { Header } from "../components/navigation/header";
import { Layout } from "../components/layout/default";
import { Footer } from "../components/navigation/footer";
import { Alert } from "../components/ui/alert";
import { Login } from "../components/ui/login";
import { InstallPrompt } from "../components/pwa/InstallPrompt";
import Head from "next/head";
import { useEffect } from "react";
import { CardTooltipProvider } from "../components/ui/CardTooltip";
import LicenseWarningBanner from "../components/admin/LicenseWarningBanner";
import { NextPageWithLayout } from "../interfaces/layout.interface";

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

function MyApp({ Component, pageProps: { session, ...pageProps } }: AppPropsWithLayout) {
  // Register service worker for PWA
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("Service Worker registered with scope:", registration.scope);
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }
  }, []);

  return (
    <SessionProvider session={session}>
      <CardTooltipProvider>
        <Head>
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/apple-touch-icon.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/favicon-32x32.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/favicon-16x16.png"
          />
          <link rel="manifest" href="/site.webmanifest" />
          <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
          <meta name="msapplication-TileColor" content="#da532c" />
          <meta name="theme-color" content="#ffffff"></meta>
          <title>Bots and Aces Deckbuilder - Build Competitive Mech Combat Decks</title>
          <meta
            name="description"
            content="The premier deck builder for Bots and Aces tactical mech combat card game. Create tournament-legal decks with real-time validation, 750 Build Point tracking, and comprehensive rule enforcement."
          />
          <meta name="keywords" content="Bots and Aces, deck builder, mech combat, card game, TCG, deck building, tournament, competitive play" />
          <meta property="og:url" content="https://botsandaces.dev/" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content="Bots and Aces Deckbuilder" />
          <meta
            property="og:description"
            content="Build competitive Bots and Aces decks with real-time validation. Track Build Points, enforce copy limits, and create tournament-ready decks for tactical mech combat."
          />
          <meta property="og:image" content="https://botsandaces.dev/botsandaces-logo.png" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta property="twitter:domain" content="botsandaces.dev" />
          <meta property="twitter:url" content="https://botsandaces.dev/" />
          <meta name="twitter:title" content="Bots and Aces Deckbuilder" />
          <meta
            name="twitter:description"
            content="Build competitive Bots and Aces decks with real-time validation, Build Point tracking, and tournament-ready deck management."
          />
          <meta
            name="twitter:image"
            content="https://botsandaces.dev/botsandaces-logo.png"
          ></meta>
        </Head>
        <LicenseWarningBanner />
        <Header />
        <Layout width={Component.layoutWidth}>
          <Component {...pageProps} />
        </Layout>
        <Footer />
        <Alert />
        <Login />
        <InstallPrompt />
      </CardTooltipProvider>
    </SessionProvider>
  );
}

export default MyApp;
