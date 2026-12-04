import React from 'react';
import { render, screen } from '@testing-library/react';
import VirtualGrid from '../../components/VirtualGrid';

describe('VirtualGrid', () => {
  it('renders a plain grid when items are below the threshold', () => {
    const items = Array.from({ length: 10 }, (_, i) => `item-${i}`);
    const { container } = render(
      <VirtualGrid items={items} keyFor={i => i} renderItem={i => <div>{i}</div>} />
    );
    // all items present
    expect(screen.getByText('item-9')).toBeInTheDocument();
    // virtualized (absolute-positioned) rows only exist above the threshold
    expect(container.querySelector('[data-index]')).toBeNull();
  });

  it('virtualizes when items exceed the threshold', async () => {
    const items = Array.from({ length: 250 }, (_, i) => `item-${i}`);
    const { container } = render(
      <VirtualGrid
        items={items}
        keyFor={i => i}
        renderItem={i => <div>{i}</div>}
        threshold={100}
        overscan={6}
      />
    );

    // virtualizer uses measured/estimated heights and renders only a window
    const sizer = Array.from(container.querySelectorAll('div'))
      .find(el => el.style.position === 'relative') as HTMLElement;
    expect(sizer).toBeTruthy();
    expect(parseInt(sizer.style.height, 10)).toBeGreaterThan(0);

    // virtual items populate on the next animation frame
    await screen.findByText('item-0', {}, { timeout: 2000 });
    const visibleRows = container.querySelectorAll('[data-index]');
    expect(visibleRows.length).toBeGreaterThan(0);
    expect(visibleRows.length).toBeLessThan(250); // far fewer than total items

    // first row is translated to the top; only its slice of items rendered
    const firstRow = visibleRows[0] as HTMLElement;
    expect(firstRow.style.transform).toContain('translateY');
  });

  it('renders nothing for an empty list', () => {
    const { container } = render(
      <VirtualGrid items={[] as string[]} keyFor={i => i} renderItem={i => <div>{i}</div>} />
    );
    expect(container.querySelector('[data-index]')).toBeNull();
    expect(screen.queryByText('item-0')).toBeNull();
  });
});
