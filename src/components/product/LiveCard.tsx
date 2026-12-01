import Link from 'next/link';
import { StoreCardDto } from '@/types/api';
import { formatPrice } from '@/lib/utils';
import type { Locale } from '@/types';

export function mediaUrl(path?: string | null) {
  return path ? new URL(path, process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5188').href : undefined;
}

export function LiveCard({ item, locale }: { item: StoreCardDto; locale: Locale }) {
  return <Link href={`/product/${encodeURIComponent(item.slug)}`} prefetch={false} className="space-y-3 rounded-xl border bg-white p-4 shadow-sm hover:border-sky-500">
    {item.imageUrl && <img loading="lazy" src={mediaUrl(item.imageUrl)} alt="" width="200" height="160" className="h-40 w-full object-contain" />}
    <p className="text-sm text-slate-500">{item.brandName}</p><h3 className="font-bold">{item.name}</h3>
    {!item.priceHidden && item.price != null && <span>{formatPrice(item.price, locale)}</span>}
  </Link>;
}
