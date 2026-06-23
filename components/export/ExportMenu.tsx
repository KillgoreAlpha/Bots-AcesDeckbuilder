import React, { useState } from 'react';
import { DeckWithCards, downloadDeckAsText, downloadDeckAsJSON, downloadDeckAsCSV, exportDeckAsPDF, exportDeckAsImagesZip } from '../../lib/exportUtils';

interface ExportMenuProps {
  deck: DeckWithCards;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({ deck }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [includeExtras, setIncludeExtras] = useState(false);

  const handleExport = async (format: 'text' | 'json' | 'csv' | 'pdf' | 'images') => {
    setIsExporting(true);

    try {
      switch (format) {
        case 'text':
          downloadDeckAsText(deck);
          break;
        case 'json':
          await downloadDeckAsJSON(deck, { includeExtras });
          break;
        case 'csv':
          downloadDeckAsCSV(deck);
          break;
        case 'pdf':
          await exportDeckAsPDF(deck, { includeExtras });
          break;
        case 'images':
          await exportDeckAsImagesZip(deck, { includeExtras });
          break;
      }

      if (typeof window !== 'undefined' && window.bus) {
        const label = format === 'pdf' ? 'PDF generated!' : format === 'images' ? 'Image ZIP downloaded!' : `Deck exported as ${format.toUpperCase()}`;
        window.bus.publish('alert', { type: 'success', message: label });
      }

      setIsOpen(false);
    } catch (error) {
      console.error('Export failed:', error);
      if (typeof window !== 'undefined' && window.bus) {
        window.bus.publish('alert', {
          type: 'error',
          message: error instanceof Error ? error.message : 'Failed to export deck. Please try again.',
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative">
      {/* Export Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center bg-cs-blue text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity disabled:opacity-50"
        disabled={isExporting}
      >
        <svg
          className="-ml-1 mr-2 h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
        {isExporting ? 'Exporting...' : 'Export Deck'}
        <svg
          className="-mr-1 ml-2 h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-cs-panel ring-1 ring-white/5 z-20">
            <div className="py-1" role="menu" aria-orientation="vertical">
              {/* Shared extras checkbox */}
              <div className="px-4 py-2 border-b border-cs-border">
                <label
                  className="flex items-center gap-2 text-xs text-cs-ghost cursor-pointer select-none"
                  onClick={e => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={includeExtras}
                    onChange={e => setIncludeExtras(e.target.checked)}
                    className="rounded border-cs-border text-cs-blue focus:ring-primary cursor-pointer"
                    disabled={isExporting}
                  />
                  Include extras (X-cards) in PDF, JSON &amp; ZIP
                </label>
              </div>

              {/* Plain Text */}
              <button
                onClick={() => handleExport('text')}
                className="w-full text-left px-4 py-2 text-sm text-cs-ghost hover:bg-cs-surface hover:text-cs-fg flex items-center bg-cs-panel"
                role="menuitem"
                disabled={isExporting}
              >
                <svg
                  className="mr-3 h-5 w-5 text-cs-dim"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <div className="font-medium">Plain Text</div>
                  <div className="text-xs text-cs-dim">Human-readable format</div>
                </div>
              </button>

              {/* JSON */}
              <div className="px-4 py-2 text-sm text-cs-ghost hover:bg-cs-surface hover:text-cs-fg bg-cs-panel">
                <button
                  onClick={() => handleExport('json')}
                  className="w-full text-left flex items-center"
                  role="menuitem"
                  disabled={isExporting}
                >
                  <svg
                    className="mr-3 h-5 w-5 text-cs-dim shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" />
                    <path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" />
                    <path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" />
                  </svg>
                  <div>
                    <div className="font-medium">JSON</div>
                    <div className="text-xs text-cs-dim">Machine-readable format</div>
                  </div>
                </button>
              </div>

              {/* CSV */}
              <button
                onClick={() => handleExport('csv')}
                className="w-full text-left px-4 py-2 text-sm text-cs-ghost hover:bg-cs-surface hover:text-cs-fg flex items-center bg-cs-panel"
                role="menuitem"
                disabled={isExporting}
              >
                <svg
                  className="mr-3 h-5 w-5 text-cs-dim"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14 14a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2zM2 14a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2zM8 14a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H10a2 2 0 01-2-2v-2z" />
                </svg>
                <div>
                  <div className="font-medium">CSV</div>
                  <div className="text-xs text-cs-dim">Spreadsheet format</div>
                </div>
              </button>

              <div className="border-t border-cs-border my-1"></div>

              {/* Print-and-Play PDF */}
              <div className="px-4 py-2 text-sm text-cs-ghost hover:bg-cs-surface hover:text-cs-fg bg-cs-panel">
                <button
                  onClick={() => handleExport('pdf')}
                  className="w-full text-left flex items-center"
                  role="menuitem"
                  disabled={isExporting}
                >
                  <svg
                    className="mr-3 h-5 w-5 text-cs-dim shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <div className="font-medium">Print-and-Play PDF</div>
                    <div className="text-xs text-cs-dim">Cut-to-size card sheet(s)</div>
                  </div>
                </button>
              </div>

              {/* Card Images ZIP */}
              <button
                onClick={() => handleExport('images')}
                className="w-full text-left px-4 py-2 text-sm text-cs-ghost hover:bg-cs-surface hover:text-cs-fg flex items-center bg-cs-panel"
                role="menuitem"
                disabled={isExporting}
              >
                <svg
                  className="mr-3 h-5 w-5 text-cs-dim"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <div className="font-medium">Card Images (ZIP)</div>
                  <div className="text-xs text-cs-dim">All card images as a ZIP file</div>
                </div>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
