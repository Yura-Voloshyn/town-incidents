export type SortDirection = 'asc' | 'desc';

export function paginateArray<T>(items: T[], pageIndex: number, pageSize: number): T[] {
  const start = pageIndex * pageSize;
  return items.slice(start, start + pageSize);
}

export function sortBy<T>(items: T[], selector: (x: T) => number | string | Date, dir: SortDirection): T[] {
  const factor = dir === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const av = selector(a);
    const bv = selector(b);
    const an = av instanceof Date ? av.getTime() : typeof av === 'string' ? av.localeCompare(String(bv)) : Number(av);
    const bn = bv instanceof Date ? bv.getTime() : typeof bv === 'string' ? String(bv).localeCompare(String(av)) : Number(bv);
    if (an < bn) return -1 * factor;
    if (an > bn) return 1 * factor;
    return 0;
  });
}
