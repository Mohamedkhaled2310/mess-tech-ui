export function Pager({ page, total, size, change }: { page: number; total: number; size: number; change: (page: number) => void }) {
  const last = Math.max(1, Math.ceil(total / size));
  return <nav aria-label="Pagination" className="flex items-center gap-4">
    <button disabled={page <= 1} onClick={() => change(page - 1)} className="disabled:opacity-40">السابق</button>
    <span>{page} / {last}</span>
    <button disabled={page >= last} onClick={() => change(page + 1)} className="disabled:opacity-40">التالي</button>
  </nav>;
}
