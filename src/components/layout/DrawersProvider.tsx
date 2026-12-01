'use client';

import dynamic from 'next/dynamic';

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), {
  ssr: false,
});

const CompareDrawer = dynamic(() => import('@/components/compare/CompareDrawer'), {
  ssr: false,
});

export default function DrawersProvider() {
  return (
    <>
      <CartDrawer />
      <CompareDrawer />
    </>
  );
}
