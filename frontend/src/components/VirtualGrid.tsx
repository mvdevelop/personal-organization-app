import React, { useEffect, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';

interface VirtualGridProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
  keyFor: (item: T) => string
  /** Minimum item count before virtualization kicks in. */
  threshold?: number
  overscan?: number
  className?: string
}

const GRID_CLASS = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'

const ROW_ESTIMATE = 148

/** Tracks the grid column count in sync with the md:/lg: breakpoints. */
function useCols() {
  const [cols, setCols] = useState(1)

  useEffect(() => {
    const update = () => {
      setCols(
        window.matchMedia('(min-width: 1024px)').matches ? 3
        : window.matchMedia('(min-width: 768px)').matches ? 2
        : 1,
      )
    }
    update()
    const md = window.matchMedia('(min-width: 768px)')
    const lg = window.matchMedia('(min-width: 1024px)')
    md.addEventListener('change', update)
    lg.addEventListener('change', update)
    return () => {
      md.removeEventListener('change', update)
      lg.removeEventListener('change', update)
    }
  }, [])

  return cols
}

/**
 * Responsive item grid that virtualizes (row-based, @tanstack/react-virtual)
 * once the list grows past `threshold` items. Below the threshold it renders
 * a plain CSS grid so small lists behave exactly as before.
 */
function VirtualGrid<T>({
  items,
  renderItem,
  keyFor,
  threshold = 100,
  overscan = 6,
  className = '',
}: VirtualGridProps<T>) {
  const cols = useCols()

  const virtualizer = useWindowVirtualizer({
    count: Math.ceil(items.length / cols),
    estimateSize: () => ROW_ESTIMATE,
    overscan,
    // Medição real por linha (TaskCards têm alturas variáveis)
    measureElement: el => el.getBoundingClientRect().height || ROW_ESTIMATE,
  })

  if (items.length <= threshold) {
    return (
      <div className={`${GRID_CLASS} ${className}`.trim()}>
        {items.map(item => (
          <React.Fragment key={keyFor(item)}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
    )
  }

  const virtualRows = virtualizer.getVirtualItems()

  return (
    <div className={className}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
        {virtualRows.map(row => {
          const start = row.index * cols
          return (
            <div
              key={row.key}
              ref={virtualizer.measureElement}
              data-index={row.index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${row.start}px)`,
              }}
              className={`${GRID_CLASS} pb-4`}
            >
              {items.slice(start, start + cols).map(item => (
                <React.Fragment key={keyFor(item)}>{renderItem(item)}</React.Fragment>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default VirtualGrid
