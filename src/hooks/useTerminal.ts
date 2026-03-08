import { useState } from 'react';
import { playEnterSound, playKeySound } from '../utils/sound';

export type HistoryItem = {
  type: 'command' | 'output' | 'error';
  content: string;
};

const INITIAL_MESSAGE = [
  "Welcome to RETRO-TERM v1.0.0",
  "Copyright (C) 2024",
  "Type 'help' for a list of commands.",
  " "
];

export const useTerminal = () => {
  const [history, setHistory] = useState<HistoryItem[]>(
    INITIAL_MESSAGE.map(line => ({ type: 'output', content: line }))
  );
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const executeCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim();
    
    // Add command to display history even if empty, to show the prompt
    setHistory(prev => [...prev, { type: 'command', content: trimmedCmd }]);

    if (!trimmedCmd) return;
    
    // Add to command history for up/down navigation
    setCommandHistory(prev => [trimmedCmd, ...prev]);
    setHistoryIndex(-1);

    const parts = trimmedCmd.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    let output: string | string[] = '';
    let type: 'output' | 'error' = 'output';

    switch (command) {
      case 'help':
        output = [
          "Available commands:",
          "  help     - Show this help message",
          "  clear    - Clear the terminal screen",
          "  echo     - Print arguments to the screen",
          "  date     - Show current date and time",
          "  whoami   - Display current user",
          "  about    - About this project",
          "  reboot   - Reload the terminal",
          "  ls       - List directory contents (fake)",
          "  cat      - Read file (fake)"
        ];
        break;
      case 'clear':
        setHistory([]);
        return;
      case 'echo':
        output = args.join(' ');
        break;
      case 'date':
        output = new Date().toString();
        break;
      case 'whoami':
        output = 'guest@retro-term';
        break;
      case 'about':
        output = "Built with React + Tailwind by an AI Assistant.";
        break;
      case 'reboot':
        setHistory([]);
        setTimeout(() => {
            setHistory(INITIAL_MESSAGE.map(line => ({ type: 'output', content: line })));
        }, 1000);
        return;
      case 'ls':
        output = [
            "drwxr-xr-x  2 guest  users  4096 Oct 27 10:00 .",
            "drwxr-xr-x  4 root   root   4096 Oct 27 09:58 ..",
            "-rw-r--r--  1 guest  users    14 Oct 27 10:01 secret.txt",
            "-rwxr-xr-x  1 guest  users  8192 Oct 27 10:02 doom.exe"
        ];
        break;
      case 'cat':
        if (args.length === 0) {
            type = 'error';
            output = "usage: cat <filename>";
        } else if (args[0] === 'secret.txt') {
            output = "The code is 42.";
        } else if (args[0] === 'doom.exe') {
            type = 'error';
            output = "Binary file not displayed.";
        } else {
            type = 'error';
            output = `cat: ${args[0]}: No such file or directory`;
        }
        break;
      default:
        type = 'error';
        output = `Command not found: ${command}`;
    }

    if (Array.isArray(output)) {
      setHistory(prev => [
        ...prev,
        ...output.map(line => ({ type: 'output' as const, content: line }))
      ]);
    } else {
      setHistory(prev => [...prev, { type, content: output }]);
    }
    
    playEnterSound();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = Math.min(historyIndex + 1, commandHistory.length - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else {
        playKeySound();
    }
  };

  return {
    history,
    input,
    setInput,
    handleKeyDown,
  };
};
