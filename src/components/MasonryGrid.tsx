import React, { useEffect, useMemo, useState } from 'react';

interface MasonryGridProps<T> {
  items: T[];
  getKey: (item: T) => string;
  estimateHeight?: (item: T) => number;
  maxColumns?: 2 | 3 | 4;
  gapClassName?: string;
  columnGapClassName?: string;
  renderItem: (item: T, index: number) => React.ReactNode;
}

function getViewportColumns(maxColumns: 2 | 3 | 4): number {
  if (typeof window === 'undefined') return maxColumns;
  const width = window.innerWidth;
  if (width < 768) return 1;
  if (width < 1024) return Math.min(2, maxColumns);
  return maxColumns;
}

export function MasonryGrid<T>({
  items,
  getKey,
  estimateHeight,
  maxColumns = 3,
  gapClassName = 'gap-6',
  columnGapClassName = 'gap-6',
  renderItem,
}: MasonryGridProps<T>) {
  const [viewportCols, setViewportCols] = useState<number>(() =>
    getViewportColumns(maxColumns)
  );

  useEffect(() => {
    const update = () => setViewportCols(getViewportColumns(maxColumns));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [maxColumns]);

  const effectiveCols = useMemo(() => {
    const count = items.length;
    if (count <= 1) return 1;
    if (viewportCols === 1) return 1;
    if (count === 2) return 2;
    if (count === 4 && viewportCols === 3) return 2;
    return Math.min(viewportCols, count);
  }, [items.length, viewportCols]);

  const columns = useMemo(() => {
    const buckets: { item: T; originalIndex: number }[][] = Array.from(
      { length: effectiveCols },
      () => []
    );
    const heights = new Array<number>(effectiveCols).fill(0);

    items.forEach((item, originalIndex) => {
      let targetCol = 0;
      for (let c = 1; c < effectiveCols; c++) {
        if (heights[c] < heights[targetCol]) {
          targetCol = c;
        }
      }
      buckets[targetCol].push({ item, originalIndex });
      const weight = estimateHeight ? Math.max(1, estimateHeight(item)) : 100;
      heights[targetCol] += weight;
    });

    return buckets;
  }, [items, effectiveCols, estimateHeight]);

  if (effectiveCols === 1) {
    return (
      <div
        className={`flex flex-col ${gapClassName} ${
          items.length === 1 && viewportCols > 1 ? 'max-w-2xl mx-auto w-full' : 'w-full'
        }`}
      >
        {items.map((item, idx) => (
          <React.Fragment key={getKey(item)}>{renderItem(item, idx)}</React.Fragment>
        ))}
      </div>
    );
  }

  const gridColsClass =
    effectiveCols === 2
      ? 'grid-cols-2'
      : effectiveCols === 3
      ? 'grid-cols-3'
      : 'grid-cols-4';

  return (
    <div className={`grid ${gridColsClass} ${gapClassName} items-start w-full`}>
      {columns.map((colItems, colIdx) => (
        <div key={`masonry-col-${colIdx}`} className={`flex flex-col ${columnGapClassName} min-w-0`}>
          {colItems.map(({ item, originalIndex }) => (
            <React.Fragment key={getKey(item)}>
              {renderItem(item, originalIndex)}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
