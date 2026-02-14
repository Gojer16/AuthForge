import { useCountdown } from '../../hooks/useCountdown';

interface TOTPCodeProps {
  issuer?: string;
  accountName: string;
  code: string;
  expiresAt: number;
  period?: number;
}

export const TOTPCode = ({ 
  issuer, 
  accountName, 
  code, 
  expiresAt, 
  period = 30 
}: TOTPCodeProps) => {
  const { remainingSeconds, progress, isExpiring } = useCountdown(expiresAt, period);
  
  // Format code with space in middle (e.g., "123 456")
  const formattedCode = code ? `${code.slice(0, 3)} ${code.slice(3)}` : '--- ---';
  
  // Mask code partially
  const displayCode = `${code.slice(0, 3)} ${code.slice(3, 6)}`;
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-3">
      <div className="flex justify-between items-start mb-3">
        <div>
          {issuer && (
            <p className="text-sm font-semibold text-gray-900">{issuer}</p>
          )}
          <p className="text-sm text-gray-500">{accountName}</p>
        </div>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="text-blue-600 text-sm font-medium hover:text-blue-700"
        >
          Copy
        </button>
      </div>
      
      <div className="text-center py-2">
        <span className="text-4xl font-bold tracking-wider text-gray-900">
          {displayCode}
        </span>
      </div>
      
      {/* Progress Bar */}
      <div className="mt-3">
        <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              isExpiring ? 'bg-red-500' : 'bg-blue-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className={`text-xs text-center mt-1 ${isExpiring ? 'text-red-500' : 'text-gray-400'}`}>
          {remainingSeconds}s
        </p>
      </div>
    </div>
  );
};