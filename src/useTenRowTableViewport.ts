import { useLayoutEffect, useRef, useState } from 'react';

const MAX_VISIBLE_ROWS = 10;
const INITIAL_VIEWPORT_HEIGHT = 900;

export function useTenRowTableViewport(rowCount: number, rowsKey: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const wrapper = ref.current;
    if (!wrapper || rowCount <= MAX_VISIBLE_ROWS) {
      setMeasuredHeight(null);
      return;
    }

    setMeasuredHeight(null);
    wrapper.scrollTop = 0;
    let width = wrapper.clientWidth;
    let frame = 0;
    const measure = () => {
      const tableTop = wrapper.getBoundingClientRect().top;
      const rows = [...wrapper.querySelectorAll<HTMLTableRowElement>('tbody tr[data-index]')]
        .filter(row => Number(row.dataset.index) < MAX_VISIBLE_ROWS)
        .sort((left, right) => Number(left.dataset.index) - Number(right.dataset.index));
      if (rows.length < MAX_VISIBLE_ROWS) return;
      const bottomBorder = Number.parseFloat(getComputedStyle(wrapper).borderBottomWidth) || 0;
      const nextHeight = Math.ceil(rows[MAX_VISIBLE_ROWS - 1].getBoundingClientRect().bottom - tableTop + wrapper.scrollTop + bottomBorder);
      setMeasuredHeight(current => current === nextHeight ? current : nextHeight);
    };
    const observer = new ResizeObserver(() => {
      const nextWidth = wrapper.clientWidth;
      if (nextWidth !== width) {
        width = nextWidth;
        wrapper.scrollTop = 0;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
        return;
      }
      measure();
    });
    const mutations = new MutationObserver(measure);
    observer.observe(wrapper);
    const table = wrapper.querySelector('table');
    if (table?.tHead) observer.observe(table.tHead);
    const body = table?.tBodies[0];
    if (body) {
      observer.observe(body);
      mutations.observe(body, { childList: true, characterData: true, subtree: true });
    }
    frame = requestAnimationFrame(measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
    };
  }, [rowCount, rowsKey]);

  return { ref, maxHeight: rowCount > MAX_VISIBLE_ROWS ? measuredHeight ?? INITIAL_VIEWPORT_HEIGHT : 'none' };
}
