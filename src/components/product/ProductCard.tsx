'use client';

import React, { memo } from 'react';
import Link from 'next/link';
import { Product, Locale } from '@/types';
import { useCartStore } from '@/stores/useCartStore';
import { useCompareStore } from '@/stores/useCompareStore';
import { formatPrice } from '@/lib/utils';
import { ShoppingCart, Scale, Star, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  locale: Locale;
}

function ProductCardComponent({ product, locale }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const addToCompare = useCompareStore((state) => state.addToCompare);
  // Precise selector for compare state
  const inCompare = useCompareStore((state) => state.items.some((it) => it.id === product.id));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-subtle hover:shadow-hover hover:border-petrol-300 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
      <div>
        {/* Image & Badges */}
        <div className="relative h-48 w-full p-4 flex items-center justify-center bg-white border-b border-slate-100 overflow-hidden">
          {/* Top Badges */}
          <div className="absolute top-3 start-3 z-10 flex flex-col gap-1.5">
            {product.discountPercent && (
              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-black shadow-xs">
                -{product.discountPercent}%
              </span>
            )}
            {product.isHot && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-extrabold uppercase">
                HOT
              </span>
            )}
          </div>

          {/* Compare Button */}
          <button
            type="button"
            onClick={() => addToCompare(product)}
            className={`absolute top-3 end-3 z-10 p-2 rounded-xl transition-all shadow-xs ${
              inCompare
                ? 'bg-sky-600 text-white'
                : 'bg-white/90 text-slate-500 hover:bg-sky-50 hover:text-sky-700 border border-slate-200'
            }`}
            title="مقارنة المواصفات"
          >
            <Scale className="w-4 h-4" />
          </button>

          {/* Image */}
          <Link href={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name[locale]}
              loading="lazy"
              decoding="async"
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>
        </div>

        {/* Body Content */}
        <div className="p-4 space-y-2.5">
          {/* Brand & Rating */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-petrol-700 text-[11px] bg-petrol-50 px-2 py-0.5 rounded border border-petrol-100">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="text-slate-700 font-bold text-[11px]">{product.rating}</span>
              <span className="text-slate-400 text-[10px]">({product.reviewsCount})</span>
            </div>
          </div>

          {/* Title */}
          <Link href={`/product/${product.id}`} className="block group-hover:text-petrol-700 transition-colors">
            <h3 className="font-bold text-sm text-petrol-950 line-clamp-2 leading-snug">
              {product.name[locale]}
            </h3>
            <span className="text-[11px] font-mono text-slate-400 mt-0.5 block">{product.model}</span>
          </Link>

          {/* Brief Specs */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {product.brief[locale]}
          </p>

          {/* Stock status indicator */}
          <div className="flex items-center gap-1.5 text-[11px]">
            {product.inStock ? (
              <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                متوفر في المخزن
              </span>
            ) : (
              <span className="text-amber-600 font-medium">توريد بالطلب (3-5 أيام)</span>
            )}
          </div>
        </div>
      </div>

      {/* Footer / Price & Add to Cart */}
      <div className="p-4 pt-0 mt-2 border-t border-slate-50 flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-400 block -mb-0.5">السعر</span>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-black text-petrol-900 font-mono">
              {formatPrice(product.price, locale)}
            </span>
            {product.oldPrice && (
              <span className="text-xs text-slate-400 line-through font-mono">
                {formatPrice(product.oldPrice, locale)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => addItem(product)}
          className="p-2.5 rounded-xl bg-petrol-700 hover:bg-petrol-800 text-white transition-all shadow-sm hover:shadow flex items-center gap-1.5 text-xs font-bold"
          title="إضافة للسلة"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="hidden sm:inline">أضف</span>
        </button>
      </div>
    </div>
  );
}

// React.memo with comparison
export const ProductCard = memo(ProductCardComponent, (prev, next) => {
  return (
    prev.product.id === next.product.id &&
    prev.product.price === next.product.price &&
    prev.locale === next.locale
  );
});
