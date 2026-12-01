'use client';
import { Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { catalogService as api } from '@/services/catalogService';
import { useLanguage } from '@/context/LanguageContext';
import { LiveCard } from '@/components/product/LiveCard';
import { Pager } from '@/components/Pager';

function Catalog() {
  const { locale, t } = useLanguage();
  const params = useSearchParams(), router = useRouter(), path = usePathname();
  const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
  const category = params.get('category') || undefined, brand = params.get('brand') || undefined;
  const sort = params.get('sort') || 'Newest';
  const request = { page, pageSize: 12, category, brand: brand ? [brand] : undefined, sort, q: params.get('q') || undefined };
  const products = useQuery({ queryKey: ['products', locale, request], queryFn: () => api.getProducts(request) });
  const brands = useQuery({ queryKey: ['brands', locale], queryFn: api.getBrands });
  const categories = useQuery({ queryKey: ['categories', locale], queryFn: api.getCategories });
  function change(key: string, value: string) {
    const query = new URLSearchParams(params.toString());
    if (key !== 'page') query.delete('page');
    if (value) query.set(key, value); else query.delete(key);
    router.push(`${path}?${query}`, { scroll: false });
  }
  return <section className="max-w-7xl mx-auto p-6 space-y-6">
    <h1 className="text-2xl font-bold">{t('featuredProductsTitle')}</h1>
    <div className="flex flex-wrap items-center gap-4">
      <select aria-label="Category" value={category || ''} onChange={e => change('category', e.target.value)}><option value="">كل الفئات</option>{categories.data?.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
      <select aria-label="Brand" value={brand || ''} onChange={e => change('brand', e.target.value)}><option value="">كل الماركات</option>{brands.data?.map(b => <option key={b.id} value={b.slug}>{b.name}</option>)}</select>
      <select aria-label="Sort" value={sort} onChange={e => change('sort', e.target.value)}><option value="Newest">الأحدث</option><option value="PriceAsc">الأقل سعراً</option><option value="PriceDesc">الأعلى سعراً</option></select>
      <button onClick={() => router.push(path)}>إعادة ضبط</button>
    </div>
    {products.isPending ? <p role="status">جار تحميل المنتجات…</p> : products.isError ? <p role="alert">تعذر تحميل المنتجات. <button onClick={() => products.refetch()}>إعادة المحاولة</button></p> : <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{products.data.items.map(item => <LiveCard key={item.id} item={item} locale={locale} />)}</div>
      {!products.data.items.length && <p>لا توجد منتجات</p>}
      <Pager page={page} size={products.data.pageSize} total={products.data.totalCount} change={n => change('page', String(n))} />
    </>}
  </section>;
}
export default function Page() { return <Suspense fallback={<p role="status">جار التحميل…</p>}><Catalog /></Suspense>; }
