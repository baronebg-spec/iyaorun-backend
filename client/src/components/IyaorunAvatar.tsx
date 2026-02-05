import { useEffect, useState } from "react";

interface IyaorunAvatarProps {
  isThinking?: boolean;
}

export default function IyaorunAvatar({ isThinking = false }: IyaorunAvatarProps) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (isThinking) {
      setPulse(true);
      const interval = setInterval(() => {
        setPulse(p => !p);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setPulse(false);
    }
  }, [isThinking]);

  return (
    <div className="fixed bottom-8 left-8 z-50">
      <div className="relative">
        {/* Aura animada */}
        <div className={`absolute inset-0 rounded-full transition-all duration-1000 ${
          isThinking 
            ? 'bg-gradient-radial from-purple-500/40 via-purple-500/20 to-transparent scale-150 animate-pulse' 
            : 'bg-gradient-radial from-purple-500/20 to-transparent scale-125'
        }`} />
        
        {/* Rostinho */}
        <div className={`relative w-20 h-20 rounded-full overflow-hidden ring-2 transition-all duration-500 ${
          isThinking 
            ? 'ring-purple-400 ring-opacity-100 scale-110' 
            : 'ring-purple-500 ring-opacity-50'
        }`}>
          <img
            src="/iyaorun-face.png"
            alt="IYAORUN"
            className={`w-full h-full object-cover transition-transform duration-1000 ${
              pulse ? 'scale-110' : 'scale-100'
            }`}
          />
          
          {/* Overlay de brilho */}
          <div className={`absolute inset-0 bg-gradient-to-br from-white/20 to-transparent transition-opacity duration-500 ${
            isThinking ? 'opacity-100' : 'opacity-0'
          }`} />
        </div>

        {/* Indicador de pensamento */}
        {isThinking && (
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center animate-bounce">
            <div className="flex gap-0.5">
              <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
              <div className="w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
            </div>
          </div>
        )}

        {/* Nome */}
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <div className="bg-gray-900 bg-opacity-90 rounded-lg px-3 py-1 shadow-lg">
            <span className={`text-xs font-medium transition-colors duration-500 ${
              isThinking ? 'text-purple-400' : 'text-purple-300'
            }`}>
              {isThinking ? 'Pensando...' : 'IYAORUN'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
