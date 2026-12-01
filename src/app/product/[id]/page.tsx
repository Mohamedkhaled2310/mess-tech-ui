'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/context/LanguageContext';
import { useCartStore } from '@/stores/useCartStore';
import { useCompareStore } from '@/stores/useCompareStore';
import { catalogService } from '@/services/catalogService';
import { mediaUrl } from '@/components/product/LiveCard';
import { formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

const translated = (text: string) => ({ ar: text, en: text });
export default function Page() {
  const { id } = useParams<{id: string}>();
  const { locale, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const add = useCartStore(s => s.addItem), compare = useCompareStore(s => s.addToCompare);
  const result = useQuery({ queryKey: ['product', locale, id], queryFn: () => catalogService.getProductBySlug(id), retry: false });
  if (result.isPending) return <p role="status" className="p-8">جار تحميل المنتج…</p>;
  if (result.isError) return <section className="p-8"><h1 role="alert">{(result.error as {status?:number}).status === 404 ? 'المنتج غير موجود' : 'تعذر تحميل المنتج'}</h1><Link href="/catalog">تصفح المنتجات</Link></section>;
  const d = result.data;
  const price = d.offer?.price ?? d.price;
  const available = !d.priceHidden && price != null && d.stockStatus !== 'Unavailable';
  const product: Product = { id: d.id, slug: d.slug, name: translated(d.name), model: d.modelNumber || d.sku, brand: d.brandName || '', category: d.breadcrumb.at(-1)?.slug || '', price: price ?? 0, image: mediaUrl((d.images.find(i => i.isMain) || d.images[0])?.url) || '', inStock: available, rating: 0, reviewsCount: 0, specs: d.specs.map(s => ({key: translated(s.name), value: translated(s.value)})), brief: translated(d.description || '') };
  return <article className="mx-auto max-w-4xl p-8 space-y-5">
    <Link href="/catalog">تصفح المنتجات</Link><h1 className="text-2xl font-bold">{d.name}</h1>
    {product.image && <img src={product.image} alt={d.name} className="h-64 object-contain" />}<p>{d.description}</p>
    {!d.priceHidden && price != null && <p>{formatPrice(price, locale)}</p>}
    <div className="flex gap-4 items-center"><input aria-label="Quantity" className="border w-20 p-2" type="number" min="1" value={quantity} onChange={e => setQuantity(Math.max(1, Math.floor(Number(e.target.value)) || 1))} />
      <button disabled={!available} className="rounded bg-petrol-800 text-white px-4 py-2 disabled:opacity-50" onClick={() => add(product, quantity)}>{t('addToCart')}</button>
      <button disabled={!available} title={t('addToCompare')} onClick={() => compare(product)}>{t('addToCompare')}</button></div>
    <dl>{d.specs.map(s => <div key={s.specId} className="flex gap-4 border-b py-2"><dt>{s.name}</dt><dd>{s.value} {s.unit}</dd></div>)}</dl>
  </article>;
}
