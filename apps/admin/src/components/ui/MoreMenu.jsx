'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';

/**
 * Standard Admin More Actions Dropdown Menu (Design System v2)
 * Houses secondary actions to keep tables and headers uncluttered.
 */
export default function MoreMenu({
  items = [],
  align = 'right',
  size = 'default',
  title = 'More actions',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const buttonSizeClasses = {
    small: 'w-8 h-8 rounded-md p-1.5',
    default: 'w-10 h-10 rounded-lg p-2.5',
  }[size] || 'w-10 h-10 rounded-lg p-2.5';

  const iconSizes = {
    small: 'w-4 h-4',
    default: 'w-5 h-5',
  }[size] || 'w-5 h-5';

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <button
        type="button"
        title={title}
        aria-label={title}
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${buttonSizeClasses}`}
      >
        <MoreVertical className={iconSizes} />
      </button>

      {isOpen && (
        <div
          role="menu"
          className={`absolute mt-1.5 w-48 rounded-xl bg-white border border-outline/20 shadow-lg py-1.5 z-30 focus:outline-none ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return <div key={`div-${index}`} className="my-1 border-t border-outline/10" />;
            }

            const ItemIcon = item.icon;
            const isDanger = item.variant === 'danger';

            return (
              <button
                key={index}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setIsOpen(false);
                  if (item.onClick) item.onClick();
                }}
                className={`w-full text-left px-3.5 py-2 text-[14px] font-medium flex items-center gap-2.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  isDanger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                {ItemIcon && (
                  <ItemIcon
                    className={`w-4 h-4 shrink-0 ${isDanger ? 'text-red-600' : 'text-on-surface-variant'}`}
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
