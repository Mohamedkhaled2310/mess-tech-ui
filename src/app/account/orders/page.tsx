'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Pager } from '@/components/Pager';
import { orderService } from '@/services/orderService';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatPrice } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

export default function Orders() {
  const [page, setPage] = useState(1);
  const user = useAuthStore(s => s.user), {locale} = useLanguage();
  const orders = useQuery({queryKey: ['orders', user?.id, page], queryFn: () => orderService.getMyOrders(page, 12), staleTime: 0});
  return <section className="max-w-4xl mx-auto p-8 space-y-4"><h1 className="text-2xl font-bold">سجل طلباتي السابقة</h1>
    {orders.isPending ? <p role="status">جار تحميل الطلبات…</p> : orders.isError ? <p role="alert">تعذر تحميل الطلبات</p> : <>
      {!orders.data.items.length && <p>لا توجد طلبات</p>}
      <ul>{orders.data.items.map(o => <li className="flex gap-6 border-b py-3" key={o.id}><strong>{o.orderNumber}</strong><span>{o.status}</span><span>{formatPrice(o.total, locale)}</span></li>)}</ul>
      <Pager page={page} total={orders.data.totalCount} size={orders.data.pageSize} change={setPage} />
    </>}</section>;
}
