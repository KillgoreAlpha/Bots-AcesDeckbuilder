import React, { useState, useCallback } from 'react';

interface ShareDialogProps {
  deckId: string;
  deckTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

interface SharePlatform {
  name: string;
  hoverClasses: string;
  icon: React.ReactNode;
  share: (deckUrl: string, deckTitle: string) => void | Promise<void>;
}

const TwitterIcon = (
  <svg className="w-8 h-8 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
  </svg>
);

const RedditIcon = (
  <svg className="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
  </svg>
);

const DiscordIcon = (
  <svg className="w-8 h-8 text-indigo-500" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
  </svg>
);

const CloseIcon = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CheckIcon = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const CopyIcon = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

// Config-driven so adding another share target is one array entry instead of
// a copy-pasted button block kept in sync by hand.
const SHARE_PLATFORMS: SharePlatform[] = [
  {
    name: 'Twitter',
    hoverClasses: 'hover:border-blue-400 hover:bg-cs-panel',
    icon: TwitterIcon,
    share: (deckUrl, deckTitle) => {
      const text = encodeURIComponent(`Check out my Bots and Aces deck: ${deckTitle}`);
      const url = encodeURIComponent(deckUrl);
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    },
  },
  {
    name: 'Reddit',
    hoverClasses: 'hover:border-orange-500 hover:bg-orange-50',
    icon: RedditIcon,
    share: (deckUrl, deckTitle) => {
      const title = encodeURIComponent(`${deckTitle} - Bots and Aces Deck`);
      const url = encodeURIComponent(deckUrl);
      window.open(`https://reddit.com/submit?title=${title}&url=${url}`, '_blank');
    },
  },
  {
    name: 'Discord',
    hoverClasses: 'hover:border-cs-blue hover:bg-cs-surface',
    icon: DiscordIcon,
    share: async (deckUrl, deckTitle) => {
      // Discord doesn't have a direct share URL, but we can copy a formatted message
      const message = `Check out my Bots and Aces deck: **${deckTitle}**\n${deckUrl}`;
      try {
        await navigator.clipboard.writeText(message);
        window.bus.publish('alert', { type: 'success', message: 'Discord message copied to clipboard! Paste it in your Discord channel.' });
      } catch (error) {
        console.error('Failed to copy Discord message:', error);
        window.bus.publish('alert', { type: 'error', message: 'Failed to copy message to clipboard' });
      }
    },
  },
];

const ShareDialog: React.FC<ShareDialogProps> = ({
  deckId,
  deckTitle,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const deckUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/decks/${deckId}`
    : '';

  const handleCopyUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(deckUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
      window.bus.publish('alert', { type: 'error', message: 'Failed to copy URL to clipboard' });
    }
  }, [deckUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-cs-panel rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-cs-fg">Share Deck</h3>
          <button
            onClick={onClose}
            className="text-cs-dim hover:text-cs-ghost"
            aria-label="Close dialog"
          >
            {CloseIcon}
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* URL Copy Section */}
          <div>
            <label className="block text-sm font-medium text-cs-ghost mb-2">
              Deck URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={deckUrl}
                readOnly
                className="flex-1 px-3 py-2 border border-cs-border rounded-lg bg-cs-panel text-cs-ghost text-sm"
              />
              <button
                onClick={handleCopyUrl}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-cs-blue text-white hover:bg-cs-blue'
                }`}
              >
                {copied ? CheckIcon : CopyIcon}
              </button>
            </div>
            {copied && (
              <p className="text-sm text-green-600 mt-1">URL copied to clipboard!</p>
            )}
          </div>

          {/* Social Media Buttons */}
          <div>
            <label className="block text-sm font-medium text-cs-ghost mb-3">
              Share on Social Media
            </label>
            <div className="grid grid-cols-3 gap-3">
              {SHARE_PLATFORMS.map((platform) => (
                <button
                  key={platform.name}
                  onClick={() => platform.share(deckUrl, deckTitle)}
                  className={`flex flex-col items-center gap-2 p-4 border-2 border-cs-border rounded-lg transition-colors ${platform.hoverClasses}`}
                >
                  {platform.icon}
                  <span className="text-sm font-medium text-cs-ghost">{platform.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Embed Code Section (Optional) */}
          <div>
            <label className="block text-sm font-medium text-cs-ghost mb-2">
              Embed Code (for forums/websites)
            </label>
            <textarea
              value={`[url=${deckUrl}]${deckTitle} - Bots and Aces Deck[/url]`}
              readOnly
              className="w-full px-3 py-2 border border-cs-border rounded-lg bg-cs-panel text-cs-ghost text-sm font-mono resize-none"
              rows={2}
              onClick={(e) => e.currentTarget.select()}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t bg-cs-panel rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-cs-raised text-cs-ghost font-medium rounded-lg hover:bg-cs-muted"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareDialog;
