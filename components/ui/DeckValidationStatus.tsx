import { FunctionComponent } from 'react';

interface IDeckValidationStatusProps {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
  isValidating?: boolean;
  showDetails?: boolean;
}

export const DeckValidationStatus: FunctionComponent<IDeckValidationStatusProps> = ({
  isValid,
  errors,
  warnings = [],
  isValidating = false,
  showDetails = true,
}) => {
  // Determine overall status
  const hasErrors = errors.length > 0;
  const hasWarnings = warnings.length > 0;
  const isLegal = isValid && !hasErrors;

  if (isValidating) {
    return (
      <div className="bg-cs-surface p-4 rounded-lg shadow-md">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
          <span className="text-cs-ghost">Validating deck...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cs-surface p-4 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold">Deck Status</h3>
        {isLegal ? (
          <span className="flex items-center text-green-600 font-bold">
            <span className="text-2xl mr-1">✓</span>
            Legal
          </span>
        ) : (
          <span className="flex items-center text-red-600 font-bold">
            <span className="text-2xl mr-1">✗</span>
            Invalid
          </span>
        )}
      </div>

      {/* Status Summary Card */}
      <div className={`p-4 rounded-lg border-2 mb-4 ${
        isLegal
          ? 'bg-cs-surface border-green-500'
          : 'bg-cs-surface border-red-500'
      }`}>
        <div className="flex items-center">
          <span className="text-4xl mr-3">
            {isLegal ? '✓' : '✗'}
          </span>
          <div>
            <div className={`text-lg font-bold ${isLegal ? 'text-green-400' : 'text-red-400'}`}>
              {isLegal ? 'Deck is Tournament Legal' : 'Deck Has Issues'}
            </div>
            <div className={`text-sm ${isLegal ? 'text-green-500' : 'text-red-500'}`}>
              {isLegal
                ? 'This deck meets all requirements and can be used in tournaments.'
                : `${errors.length} error${errors.length !== 1 ? 's' : ''} must be fixed before this deck is legal.`
              }
            </div>
          </div>
        </div>
      </div>

      {/* Errors Section */}
      {hasErrors && showDetails && (
        <div className="mb-4">
          <div className="flex items-center mb-2">
            <span className="text-red-600 font-bold text-sm">
              ✗ ERRORS ({errors.length})
            </span>
          </div>
          <div className="space-y-2">
            {errors.map((error, index) => (
              <div
                key={index}
                className="flex items-start p-3 bg-red-950/40 border border-red-800 rounded"
              >
                <span className="text-red-500 font-bold mr-2 shrink-0">•</span>
                <span className="text-sm text-red-400">{error}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings Section */}
      {hasWarnings && showDetails && (
        <div className="mb-4">
          <div className="flex items-center mb-2">
            <span className="text-yellow-600 font-bold text-sm">
              ⚠ WARNINGS ({warnings.length})
            </span>
          </div>
          <div className="space-y-2">
            {warnings.map((warning, index) => (
              <div
                key={index}
                className="flex items-start p-3 bg-yellow-950/40 border border-yellow-700 rounded"
              >
                <span className="text-yellow-500 font-bold mr-2 shrink-0">•</span>
                <span className="text-sm text-yellow-400">{warning}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats Summary */}
      {!isLegal && (
        <div className="mt-4 p-3 bg-cs-panel border border-cs-border rounded text-sm">
          <p className="text-cs-fg font-medium mb-2">Quick Fixes:</p>
          <ul className="space-y-1 text-cs-blue-bright text-xs">
            {errors.some(e => e.includes('60 cards')) && (
              <li>• Adjust your Pilot Deck to exactly 60 cards (Skills + Attacks)</li>
            )}
            {errors.some(e => e.includes('terrain')) && (
              <li>• Select exactly 1 terrain card</li>
            )}
            {errors.some(e => e.includes('build point')) && (
              <li>• Reduce equipment or lower pilot level to stay within 750 BP</li>
            )}
            {errors.some(e => e.includes('Skill Rank')) && (
              <li>• Remove or substitute skill cards to match your pilot&apos;s ranks</li>
            )}
            {errors.some(e => e.includes('copies')) && (
              <li>• Reduce card copies to respect limits (3 for most, 1 for sub-systems)</li>
            )}
          </ul>
        </div>
      )}

    </div>
  );
};
