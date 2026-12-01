'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { orderService } from '@/services/orderService';

function Tracker() {
  const params = useSearchParams();
  const [orderNumber, order] = useState(params.get('order') || ''), [phone, setPhone] = useState(params.get('phone') || '');
  const lookup = useMutation({ mutationFn: orderService.trackOrder });
  return <section className="max-w-3xl mx-auto p-8 space-y-4"><h1 className="text-2xl font-bold">تتبع الطلب</h1>
    <form className="flex flex-wrap gap-4" onSubmit={e => { e.preventDefault(); lookup.mutate({orderNumber: orderNumber.trim(), phone: phone.trim()}); }}>
      <input required disabled={lookup.isPending} className="border p-2" placeholder="رقم الطلب" value={orderNumber} onChange={e => {order(e.target.value); lookup.reset();}} />
      <input required disabled={lookup.isPending} className="border p-2" placeholder="رقم الهاتف" type="tel" value={phone} onChange={e => {setPhone(e.target.value); lookup.reset();}} />
      <button disabled={lookup.isPending}>بحث وتتبع</button></form>
    {lookup.isPending && <p role="status">جار البحث…</p>}
    {lookup.isError && <p role="alert">{(lookup.error as {status?:number}).status === 404 ? 'لم يتم العثور على الطلب' : 'تعذر تتبع الطلب'}</p>}
    {lookup.data && <p role="status">{lookup.data.orderNumber}: {lookup.data.status}</p>}</section>;
}
export default function Page() { return <Suspense fallback={<p role="status">جار التحميل…</p>}><Tracker /></Suspense>; }
