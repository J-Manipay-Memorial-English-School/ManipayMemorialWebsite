import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { SortableDragState } from '../../hooks/usePointerSortable';

interface DragHandleProps {
  onPointerDown: (e: React.PointerEvent) => void;
  disabled?: boolean;
  label?: string;
  size?: 'xs' | 'sm';
  className?: string;
}

export const DragHandle: React.FC<DragHandleProps> = ({
  onPointerDown,
  disabled = false,
  label = 'Drag to reorder',
  size = 'sm',
  className = '',
}) => {
  const paddingClass = size === 'xs' ? 'p-1' : 'p-1.5';
  const iconClass = size === 'xs' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={onPointerDown}
      title={disabled ? 'At least 2 items needed to reorder' : label}
      aria-label={label}
      className={`${paddingClass} rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 touch-none select-none cursor-grab active:cursor-grabbing disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 ${className}`}
    >
      <GripVertical className={iconClass} aria-hidden="true" />
    </button>
  );
};

interface OrderArrowButtonsProps {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  size?: 'xs' | 'sm';
  upLabel?: string;
  downLabel?: string;
}

export const OrderArrowButtons: React.FC<OrderArrowButtonsProps> = ({
  index,
  total,
  onMoveUp,
  onMoveDown,
  size = 'sm',
  upLabel = 'Move item earlier',
  downLabel = 'Move item later',
}) => {
  const btnPadding = size === 'xs' ? 'p-1.5 rounded-md' : 'p-2 rounded-lg';
  const iconSize = size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <>
      <button
        type="button"
        disabled={index === 0}
        onClick={onMoveUp}
        className={`${btnPadding} border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0`}
        title={upLabel}
        aria-label={upLabel}
      >
        <ArrowUp className={iconSize} aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={index >= total - 1}
        onClick={onMoveDown}
        className={`${btnPadding} border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0`}
        title={downLabel}
        aria-label={downLabel}
      >
        <ArrowDown className={iconSize} aria-hidden="true" />
      </button>
    </>
  );
};

interface SortableDragOverlayProps {
  state: SortableDragState;
}

export const SortableDragOverlay: React.FC<SortableDragOverlayProps> = ({ state }) => {
  if (!state.activeId || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed z-[120] pointer-events-none select-none flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-600 bg-white/95 dark:bg-stone-900/95 text-stone-900 dark:text-stone-100 shadow-2xl backdrop-blur-sm max-w-[260px]"
      style={{
        left: `${Math.min(state.pointerX + 14, window.innerWidth - 220)}px`,
        top: `${Math.max(12, state.pointerY - 22)}px`,
      }}
    >
      <GripVertical
        className="w-4 h-4 shrink-0 text-[var(--brand-primary)] dark:text-[var(--brand-accent)]"
        aria-hidden="true"
      />
      <span className="text-xs font-semibold truncate">{state.label}</span>
    </div>,
    document.body
  );
};
