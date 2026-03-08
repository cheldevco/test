import React, { useEffect, useRef } from 'react';
import { useTerminal } from '../hooks/useTerminal';

export const Terminal: React.FC = () => {
  const { history, input, setInput, handleKeyDown } = useTerminal();
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when history changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Keep focus on input
  useEffect(() => {
    const focusInput = () => {
        inputRef.current?.focus();
    };
    focusInput();
    window.addEventListener('click', focusInput);
    return () => window.removeEventListener('click', focusInput);
  }, []);

  return (
    <div className="crt-container font-mono text-lg p-4 md:p-8 h-screen w-screen overflow-y-auto glow-text">
      <div className="crt-overlay pointer-events-none" />
      <div className="crt-flicker pointer-events-none" />
      <div className="scanline pointer-events-none" />
      
      <div className="relative z-20">
        {history.map((item, index) => (
          <div key={index} className="mb-1">
            {item.type === 'command' ? (
              <div className="flex flex-row">
                <span className="text-green-500 mr-2 shrink-0">guest@retro-term:~$</span>
                <span className="text-green-400 whitespace-pre-wrap break-all">{item.content}</span>
              </div>
            ) : (
              <div className={`whitespace-pre-wrap break-all ${item.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                {item.content}
              </div>
            )}
          </div>
        ))}

        <div className="flex flex-row items-center">
          <span className="text-green-500 mr-2 shrink-0">guest@retro-term:~$</span>
          <div className="relative flex-grow">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-none outline-none text-green-400 font-mono caret-green-400 p-0 m-0 uppercase-off"
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
