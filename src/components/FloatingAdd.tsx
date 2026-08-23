import React, { useState, useRef, useEffect } from 'react';
import { Plus, UserPlus, Mic, FileText } from 'lucide-react';

interface FloatingAddProps {
  onOpenQuickAdd: () => void;
  onOpenAddHR: () => void;
  onOpenAddInteraction: () => void;
}

export const FloatingAdd: React.FC<FloatingAddProps> = ({
  onOpenQuickAdd,
  onOpenAddHR,
  onOpenAddInteraction
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="fab-container" ref={containerRef}>
      <div className={`fab-menu ${isOpen ? 'open' : ''}`}>
        <button
          className="fab-menu-item"
          onClick={() => {
            onOpenQuickAdd();
            setIsOpen(false);
          }}
        >
          <Mic />
          Quick Interaction
        </button>
        <button
          className="fab-menu-item"
          onClick={() => {
            onOpenAddInteraction();
            setIsOpen(false);
          }}
        >
          <FileText />
          Log Full Interaction
        </button>
        <button
          className="fab-menu-item"
          onClick={() => {
            onOpenAddHR();
            setIsOpen(false);
          }}
        >
          <UserPlus />
          Add HR Contact
        </button>
      </div>

      <button
        className={`fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Add new entry"
      >
        <Plus />
      </button>
    </div>
  );
};
