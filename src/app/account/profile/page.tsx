'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/useAuthStore';

export default function Profile() {
  const id = useAuthStore(s => s.user?.id);
  const profile = useQuery({queryKey: ['profile', id], queryFn: authService.getProfile});
  const addresses = useQuery({queryKey: ['addresses', id], queryFn: authService.getAddresses});
  return <section className="max-w-4xl mx-auto p-8 space-y-4"><h1 className="text-2xl font-bold">حسابي</h1>
    {profile.isPending ? <p role="status">جار تحميل الحساب…</p> : profile.isError ? <p role="alert">تعذر تحميل الحساب</p> : <><h2>{profile.data.fullName}</h2><p>{profile.data.email}</p><p>{profile.data.phone}</p></>}
    <h2 className="font-bold">العناوين</h2>{addresses.isPending ? <p role="status">جار تحميل العناوين…</p> : addresses.isError ? <p role="alert">تعذر تحميل العناوين</p> : addresses.data.length ? addresses.data.map(a => <p key={a.id}>{a.governorate} · {a.addressText}</p>) : <p>لا توجد عناوين</p>}
    <Link href="/account/orders">سجل طلباتي السابقة</Link></section>;
}
