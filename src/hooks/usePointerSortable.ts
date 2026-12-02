import React, { useCallback, useEffect, useRef, useState } from 'react';

export function arrayMove<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export interface SortableDragState {
  groupId: string;
  activeId: string | null;
  activeIndex: number;
  overIndex: number;
  label: string;
  pointerX: number;
  pointerY: number;
}

interface UsePointerSortableOptions<T> {
  groupId: string;
  items: readonly T[];
  getId: (item: T, index: number) => string;
  onReorder: (nextItems: T[], fromIndex: number, toIndex: number) => void | Promise<void>;
  getLabel?: (item: T, index: number) => string;
  disabled?: boolean;
}

interface DragSession {
  id: string;
  fromIndex: number;
  overIndex: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  active: boolean;
  label: string;
  pointerId: number;
}

const INITIAL_STATE: SortableDragState = {
  groupId: '',
  activeId: null,
  activeIndex: -1,
  overIndex: -1,
  label: '',
  pointerX: 0,
  pointerY: 0,
};

function findTargetIndex(
  groupId: string,
  clientX: number,
  clientY: number,
  idToIndex: Map<string, number>
): number {
  const escapedGroup =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(groupId)
      : groupId.replace(/"/g, '\\"');
  const selector = `[data-sortable-group="${escapedGroup}"][data-sortable-id]`;

  const elements = document.elementsFromPoint(clientX, clientY);
  for (const el of elements) {
    const match = (el as HTMLElement).closest?.(selector) as HTMLElement | null;
    if (match) {
      const targetId = match.dataset.sortableId;
      if (targetId && idToIndex.has(targetId)) {
        return idToIndex.get(targetId)!;
      }
    }
  }

  // Fallback across gaps / padding between cards or table rows
  const candidates = document.querySelectorAll<HTMLElement>(selector);
  let bestIdx = -1;
  let bestDistSq = 96 * 96; // max 96px snap radius

  candidates.forEach((el) => {
    const targetId = el.dataset.sortableId;
    if (!targetId || !idToIndex.has(targetId)) return;
    const rect = el.getBoundingClientRect();
    const clampedX = Math.max(rect.left, Math.min(clientX, rect.right));
    const clampedY = Math.max(rect.top, Math.min(clientY, rect.bottom));
    const dx = clientX - clampedX;
    const dy = clientY - clampedY;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestIdx = idToIndex.get(targetId)!;
    }
  });

  return bestIdx;
}

export function usePointerSortable<T>({
  groupId,
  items,
  getId,
  onReorder,
  getLabel,
  disabled = false,
}: UsePointerSortableOptions<T>) {
  const [dragState, setDragState] = useState<SortableDragState>({
    ...INITIAL_STATE,
    groupId,
  });

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const getIdRef = useRef(getId);
  getIdRef.current = getId;

  const onReorderRef = useRef(onReorder);
  onReorderRef.current = onReorder;

  const getLabelRef = useRef(getLabel);
  getLabelRef.current = getLabel;

  const sessionRef = useRef<DragSession | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevBodyCursorRef = useRef<string>('');
  const prevBodyUserSelectRef = useRef<string>('');

  const cleanupListenersRef = useRef<(() => void) | null>(null);

  const restoreBodyStyles = useCallback(() => {
    if (typeof document !== 'undefined') {
      document.body.style.cursor = prevBodyCursorRef.current;
      document.body.style.userSelect = prevBodyUserSelectRef.current;
    }
  }, []);

  const stopAutoScroll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.();
      stopAutoScroll();
      restoreBodyStyles();
    };
  }, [restoreBodyStyles, stopAutoScroll]);

  const buildIdMap = useCallback(() => {
    const map = new Map<string, number>();
    itemsRef.current.forEach((item, idx) => {
      map.set(getIdRef.current(item, idx), idx);
    });
    return map;
  }, []);

  const handlePointerDownOnHandle = useCallback(
    (id: string, index: number, label: string, e: React.PointerEvent) => {
      if (disabled || itemsRef.current.length < 2) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      e.preventDefault();
      e.stopPropagation();

      cleanupListenersRef.current?.();
      stopAutoScroll();

      const session: DragSession = {
        id,
        fromIndex: index,
        overIndex: index,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        active: false,
        label,
        pointerId: e.pointerId,
      };
      sessionRef.current = session;

      const stepAutoScroll = () => {
        const s = sessionRef.current;
        if (!s || !s.active) {
          rafRef.current = null;
          return;
        }
        const edgeThreshold = 84;
        const maxSpeed = 14;
        let deltaY = 0;

        if (s.lastY < edgeThreshold) {
          const factor = (edgeThreshold - s.lastY) / edgeThreshold;
          deltaY = -Math.ceil(maxSpeed * factor);
        } else if (s.lastY > window.innerHeight - edgeThreshold) {
          const factor = (s.lastY - (window.innerHeight - edgeThreshold)) / edgeThreshold;
          deltaY = Math.ceil(maxSpeed * factor);
        }

        if (deltaY !== 0) {
          window.scrollBy(0, deltaY);
          const nextOver = findTargetIndex(groupId, s.lastX, s.lastY, buildIdMap());
          if (nextOver !== -1 && nextOver !== s.overIndex) {
            s.overIndex = nextOver;
            setDragState((prev) =>
              prev.activeId ? { ...prev, overIndex: nextOver } : prev
            );
          }
        }

        rafRef.current = requestAnimationFrame(stepAutoScroll);
      };

      const onWindowPointerMove = (moveEvent: PointerEvent) => {
        const s = sessionRef.current;
        if (!s || moveEvent.pointerId !== s.pointerId) return;

        s.lastX = moveEvent.clientX;
        s.lastY = moveEvent.clientY;

        if (!s.active) {
          const dist = Math.hypot(moveEvent.clientX - s.startX, moveEvent.clientY - s.startY);
          if (dist < 4) return;
          s.active = true;
          prevBodyCursorRef.current = document.body.style.cursor;
          prevBodyUserSelectRef.current = document.body.style.userSelect;
          document.body.style.cursor = 'grabbing';
          document.body.style.userSelect = 'none';
          if (rafRef.current === null) {
            rafRef.current = requestAnimationFrame(stepAutoScroll);
          }
        }

        moveEvent.preventDefault();

        const nextOver = findTargetIndex(
          groupId,
          moveEvent.clientX,
          moveEvent.clientY,
          buildIdMap()
        );
        if (nextOver !== -1) {
          s.overIndex = nextOver;
        }

        setDragState({
          groupId,
          activeId: s.id,
          activeIndex: s.fromIndex,
          overIndex: s.overIndex,
          label: s.label,
          pointerX: moveEvent.clientX,
          pointerY: moveEvent.clientY,
        });
      };

      const finishDrag = (commit: boolean, endEvent?: PointerEvent) => {
        const s = sessionRef.current;
        if (!s) return;
        if (endEvent && endEvent.pointerId !== s.pointerId) return;

        sessionRef.current = null;
        cleanupListenersRef.current?.();
        cleanupListenersRef.current = null;
        stopAutoScroll();
        restoreBodyStyles();

        const wasActive = s.active;
        const fromIdx = s.fromIndex;
        const toIdx = s.overIndex;

        setDragState({ ...INITIAL_STATE, groupId });

        if (commit && wasActive && fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
          const reordered = arrayMove(itemsRef.current, fromIdx, toIdx);
          void onReorderRef.current(reordered, fromIdx, toIdx);
        }
      };

      const onWindowPointerUp = (upEvent: PointerEvent) => finishDrag(true, upEvent);
      const onWindowPointerCancel = (cancelEvent: PointerEvent) =>
        finishDrag(false, cancelEvent);

      window.addEventListener('pointermove', onWindowPointerMove, { passive: false });
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerCancel);

      cleanupListenersRef.current = () => {
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerCancel);
      };
    },
    [buildIdMap, disabled, groupId, restoreBodyStyles, stopAutoScroll]
  );

  const getItemProps = useCallback(
    (id: string) => ({
      'data-sortable-group': groupId,
      'data-sortable-id': id,
    }),
    [groupId]
  );

  const getItemDragClass = useCallback(
    (id: string, index: number) => {
      if (!dragState.activeId) return '';
      if (dragState.activeId === id) {
        return 'opacity-50 scale-[0.99] ring-2 ring-[var(--brand-primary)] dark:ring-[var(--brand-accent)] bg-stone-100/80 dark:bg-stone-800/70 transition-all duration-150';
      }
      if (dragState.overIndex === index) {
        return 'ring-2 ring-[var(--brand-accent)] dark:ring-[var(--brand-accent)] bg-amber-50/70 dark:bg-amber-950/30 transition-all duration-150';
      }
      return 'transition-all duration-150';
    },
    [dragState.activeId, dragState.overIndex]
  );

  const getHandleProps = useCallback(
    (item: T, index: number) => {
      const id = getId(item, index);
      const label = getLabelRef.current ? getLabelRef.current(item, index) : `#${index + 1}`;
      return {
        disabled: disabled || items.length < 2,
        onPointerDown: (e: React.PointerEvent) => handlePointerDownOnHandle(id, index, label, e),
      };
    },
    [disabled, getId, handlePointerDownOnHandle, items.length]
  );

  return {
    dragState,
    isDragging: dragState.activeId !== null,
    getItemProps,
    getItemDragClass,
    getHandleProps,
  };
}
