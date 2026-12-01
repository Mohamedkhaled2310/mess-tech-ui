'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { mockProducts } from '@/services/mockData';
import { ProductCard } from '@/components/product/ProductCard';
import { Zap } from 'lucide-react';

export default function ProductGridSection() {
  const { locale, t } = useLanguage();

  return (
    <section className="py-10 bg-slate-50/60 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
              <h2 className="text-xl sm:text-2xl font-black text-petrol-900">
                {t('featuredProductsTitle')}
              </h2>
            </div>
            <p className="text-xs text-slate-500">{t('featuredProductsSubtitle')}</p>
          </div>

          <Link
            href="/catalog"
            className="text-xs font-bold text-sky-700 hover:text-sky-900 underline underline-offset-4"
          >
            {t('viewAll')} &rarr;
          </Link>
        </div>

        {/* 4-Column Product Grid using memoized ProductCard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mockProducts.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}
