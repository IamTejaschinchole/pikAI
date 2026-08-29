import React, { useState } from 'react';
import {
  IconCrosshair,
} from './Icons';

export interface SampleProduct {
  id: string;
  name: string;
  category: string;
  netQty: string;
  mrp: string;
  unitSalePrice: string;
  manufacturer: string;
  careContact: string;
  country: string;
  dates: string;
  colorScheme: {
    bg: string;
    border: string;
    badge: string;
    text: string;
    accent: string;
  };
  svgType: 'chips' | 'milk' | 'biscuit' | 'juice' | 'chocolate' | 'noodles' | 'spice' | 'rice';
}

const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    id: 'chips',
    name: 'FreshBite Potato Chips',
    category: 'Snack / Classic Salted',
    netQty: '52 g',
    mrp: '₹20.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.38 per g',
    manufacturer: 'FreshFoods Pvt. Ltd., 123 Industrial Area, Pune 411057, MH',
    careContact: '1800 123 4567 · care@freshfoods.com',
    country: 'India 🇮🇳',
    dates: 'MFD: 15 JUL 2024 · EXP: 14 JAN 2025',
    colorScheme: {
      bg: 'from-blue-600 to-indigo-800',
      border: 'border-blue-400/40',
      badge: 'bg-blue-500/30 text-blue-100',
      text: 'text-white',
      accent: '#38bdf8',
    },
    svgType: 'chips',
  },
  {
    id: 'milk',
    name: 'DairyPure Toned Milk',
    category: 'Dairy / Pasteurized Milk',
    netQty: '500 ml',
    mrp: '₹28.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.056 per ml',
    manufacturer: 'PureDairy Co-op Ltd., Anand, Gujarat 388001',
    careContact: '1800 258 3333 · support@puredairy.in',
    country: 'India 🇮🇳',
    dates: 'USE BY: 03 SEP 2024 (Within 2 days of pack)',
    colorScheme: {
      bg: 'from-sky-50 to-blue-100',
      border: 'border-sky-300',
      badge: 'bg-sky-200 text-sky-800',
      text: 'text-slate-900',
      accent: '#0284c7',
    },
    svgType: 'milk',
  },
  {
    id: 'biscuit',
    name: 'NutriChoice Digestive Biscuits',
    category: 'Bakery / High Fibre Biscuits',
    netQty: '200 g',
    mrp: '₹45.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.225 per g',
    manufacturer: 'NutriBake India Ltd., Plot 45, GIDC, Vadodara 390010',
    careContact: '1800 111 222 · customercare@nutribake.com',
    country: 'India 🇮🇳',
    dates: 'PKD: 01 AUG 2024 · BEST BEFORE 6 MONTHS',
    colorScheme: {
      bg: 'from-rose-700 to-red-900',
      border: 'border-red-400/40',
      badge: 'bg-red-500/30 text-rose-100',
      text: 'text-white',
      accent: '#fb7185',
    },
    svgType: 'biscuit',
  },
  {
    id: 'juice',
    name: 'TropiCo Mango Drink',
    category: 'Beverage / Fruit Drink',
    netQty: '200 ml',
    mrp: '₹20.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.10 per ml',
    manufacturer: 'TropiCo Beverages Ltd., Chittoor, AP 517001',
    careContact: '1800 999 888 · hello@tropico.in',
    country: 'India 🇮🇳',
    dates: 'MFD: 10 JUN 2024 · EXP: 09 DEC 2024',
    colorScheme: {
      bg: 'from-amber-400 to-amber-600',
      border: 'border-amber-300',
      badge: 'bg-amber-700/30 text-amber-950',
      text: 'text-amber-950',
      accent: '#d97706',
    },
    svgType: 'juice',
  },
  {
    id: 'chocolate',
    name: 'ChocoDelight Dark Chocolate',
    category: 'Confectionery / 50% Cocoa',
    netQty: '40 g',
    mrp: '₹50.00 (Incl. of all taxes)',
    unitSalePrice: '₹1.25 per g',
    manufacturer: 'CocoaCraft Ltd., Kinfra Park, Wayanad 673121, Kerala',
    careContact: '022 66778899 · care@chocodelight.in',
    country: 'India 🇮🇳',
    dates: 'MFD: 20 MAY 2024 · BEST BEFORE 12 MONTHS',
    colorScheme: {
      bg: 'from-purple-900 to-indigo-950',
      border: 'border-purple-400/40',
      badge: 'bg-purple-500/30 text-purple-200',
      text: 'text-white',
      accent: '#c084fc',
    },
    svgType: 'chocolate',
  },
  {
    id: 'noodles',
    name: 'QuickNoodles Masala Magic',
    category: 'Instant Noodles / Instant Food',
    netQty: '70 g',
    mrp: '₹14.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.20 per g',
    manufacturer: 'QuickFoods Corp., Industrial Estate, Bengaluru 560058',
    careContact: '1800 425 6677 · feedback@quicknoodles.com',
    country: 'India 🇮🇳',
    dates: 'MFD: 28 JUL 2024 · EXP: 27 APR 2025',
    colorScheme: {
      bg: 'from-amber-400 to-yellow-500',
      border: 'border-yellow-300',
      badge: 'bg-amber-600/30 text-yellow-950',
      text: 'text-slate-900',
      accent: '#eab308',
    },
    svgType: 'noodles',
  },
  {
    id: 'spice',
    name: 'EverFresh Turmeric Powder',
    category: 'Spices / 100% Pure Agmark',
    netQty: '100 g',
    mrp: '₹34.00 (Incl. of all taxes)',
    unitSalePrice: '₹0.34 per g',
    manufacturer: 'EverFresh Spices Ltd., Erode 638001, Tamil Nadu',
    careContact: '1800 300 400 · contact@everfresh.in',
    country: 'India 🇮🇳',
    dates: 'PKD: 12 AUG 2024 · BEST BEFORE 12 MONTHS',
    colorScheme: {
      bg: 'from-emerald-700 to-teal-900',
      border: 'border-emerald-400/40',
      badge: 'bg-emerald-500/30 text-emerald-100',
      text: 'text-white',
      accent: '#34d399',
    },
    svgType: 'spice',
  },
  {
    id: 'rice',
    name: 'Annapurna Pure Basmati Rice',
    category: 'Staples / Premium Long Grain',
    netQty: '1 kg',
    mrp: '₹165.00 (Incl. of all taxes)',
    unitSalePrice: '₹165.00 per kg',
    manufacturer: 'Annapurna Agro Foods, Karnal 132001, Haryana',
    careContact: '1800 180 2020 · care@annapurnarice.com',
    country: 'India 🇮🇳',
    dates: 'PKD: 05 JUL 2024 · BEST BEFORE 24 MONTHS',
    colorScheme: {
      bg: 'from-stone-200 to-amber-100',
      border: 'border-stone-300',
      badge: 'bg-stone-300/60 text-stone-800',
      text: 'text-stone-900',
      accent: '#78716c',
    },
    svgType: 'rice',
  },
];

export const PackageGraphic: React.FC<{
  type: SampleProduct['svgType'];
  className?: string;
}> = ({ type, className = 'w-full h-full' }) => {
  switch (type) {
    case 'chips':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chipsGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            <linearGradient id="chipGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          {/* Pouch body */}
          <rect x="15" y="10" width="130" height="180" rx="14" fill="url(#chipsGrad)" stroke="#60a5fa" strokeWidth="1.5" />
          {/* Crimped top & bottom edges */}
          <path d="M15 20 H145 M15 180 H145" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Brand & Name */}
          <circle cx="28" cy="30" r="5" fill="#22c55e" />
          <rect x="25" y="27" width="6" height="6" stroke="#22c55e" strokeWidth="0.75" fill="none" />
          <text x="80" y="52" fill="#ffffff" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">FreshBite</text>
          <text x="80" y="66" fill="#bae6fd" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="sans-serif">POTATO CHIPS</text>
          <text x="80" y="77" fill="#e0f2fe" fontSize="7" fontStyle="italic" textAnchor="middle" fontFamily="serif">Classic Salted</text>
          {/* Chips illustration */}
          <ellipse cx="65" cy="115" rx="24" ry="15" fill="url(#chipGold)" transform="rotate(-15 65 115)" />
          <ellipse cx="95" cy="125" rx="26" ry="16" fill="url(#chipGold)" transform="rotate(10 95 125)" />
          <ellipse cx="78" cy="138" rx="22" ry="14" fill="#fbbf24" transform="rotate(-5 78 138)" />
          {/* Label declaration footer */}
          <rect x="25" y="158" width="110" height="18" rx="4" fill="rgba(15, 23, 42, 0.4)" />
          <text x="32" y="170" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 52 g</text>
          <text x="128" y="170" fill="#fef08a" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹20</text>
        </svg>
      );

    case 'milk':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="milkGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect x="20" y="15" width="120" height="170" rx="10" fill="url(#milkGrad)" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M20 25 H140 M20 175 H140" stroke="#0284c7" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="32" cy="32" r="4" fill="#16a34a" />
          {/* Cow / dairy emblem */}
          <circle cx="80" cy="58" r="14" fill="#0284c7" />
          <path d="M72 58 Q80 50 88 58 Q80 66 72 58" fill="#ffffff" />
          <text x="80" y="88" fill="#0369a1" fontSize="13" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">DairyPure</text>
          <text x="80" y="100" fill="#0284c7" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="sans-serif">TONED MILK</text>
          <text x="80" y="112" fill="#64748b" fontSize="7" textAnchor="middle" fontFamily="sans-serif">Pasteurized & Homogenized</text>
          {/* Milk splash wave */}
          <path d="M20 135 Q50 120 80 135 T140 130 V175 H20 Z" fill="#bae6fd" opacity="0.6" />
          <rect x="28" y="148" width="104" height="18" rx="4" fill="#0369a1" />
          <text x="36" y="160" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 500 ml</text>
          <text x="124" y="160" fill="#ffffff" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹28</text>
        </svg>
      );

    case 'biscuit':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="biscGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#be123c" />
              <stop offset="60%" stopColor="#9f1239" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
            <linearGradient id="biscWheat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          <rect x="15" y="20" width="130" height="160" rx="12" fill="url(#biscGrad)" stroke="#fb7185" strokeWidth="1.5" />
          <circle cx="28" cy="35" r="4" fill="#22c55e" />
          {/* Oval brand container */}
          <ellipse cx="80" cy="58" rx="45" ry="18" fill="#ffffff" />
          <text x="80" y="62" fill="#be123c" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">NutriChoice</text>
          <text x="80" y="88" fill="#fecdd3" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="sans-serif">DIGESTIVE BISCUITS</text>
          {/* Biscuit illustration */}
          <circle cx="80" cy="120" r="22" fill="url(#biscWheat)" stroke="#a16207" strokeWidth="1.5" strokeDasharray="3 1" />
          <circle cx="75" cy="115" r="1.5" fill="#854d0e" />
          <circle cx="85" cy="115" r="1.5" fill="#854d0e" />
          <circle cx="80" cy="125" r="1.5" fill="#854d0e" />
          <rect x="25" y="152" width="110" height="18" rx="4" fill="rgba(0,0,0,0.35)" />
          <text x="32" y="164" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 200 g</text>
          <text x="128" y="164" fill="#fde047" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹45</text>
        </svg>
      );

    case 'juice':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="juiceGrad" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          {/* Bottle cap & neck */}
          <rect x="70" y="12" width="20" height="12" rx="2" fill="#ea580c" />
          <path d="M68 24 L60 45 H100 L92 24 Z" fill="url(#juiceGrad)" />
          {/* Bottle body */}
          <rect x="42" y="45" width="76" height="138" rx="18" fill="url(#juiceGrad)" stroke="#fcd34d" strokeWidth="1.5" />
          {/* Label banner */}
          <rect x="44" y="70" width="72" height="68" fill="#ffffff" opacity="0.92" />
          <circle cx="54" cy="78" r="3" fill="#22c55e" />
          <text x="80" y="92" fill="#ea580c" fontSize="10" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">TropiCo</text>
          <text x="80" y="104" fill="#d97706" fontSize="7" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">MANGO DRINK</text>
          {/* Mango illustration */}
          <ellipse cx="80" cy="120" rx="14" ry="10" fill="#f59e0b" />
          <path d="M78 110 Q84 106 82 112" stroke="#15803d" strokeWidth="2" fill="none" />
          <rect x="48" y="152" width="64" height="16" rx="3" fill="#9a3412" />
          <text x="52" y="163" fill="#ffffff" fontSize="6.5" fontFamily="monospace">200 ml</text>
          <text x="108" y="163" fill="#fef08a" fontSize="6.5" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹20</text>
        </svg>
      );

    case 'chocolate':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chocoGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#311042" />
            </linearGradient>
          </defs>
          <rect x="16" y="25" width="128" height="150" rx="8" fill="url(#chocoGrad)" stroke="#c084fc" strokeWidth="1.2" />
          <path d="M16 35 H144 M16 165 H144" stroke="#d8b4fe" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx="28" cy="45" r="3.5" fill="#22c55e" />
          <text x="80" y="68" fill="#ffffff" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="serif">ChocoDelight</text>
          <text x="80" y="80" fill="#e9d5ff" fontSize="7" fontWeight="600" textAnchor="middle" fontFamily="sans-serif">DARK CHOCOLATE · 50%</text>
          {/* Chocolate squares */}
          <rect x="52" y="94" width="24" height="20" rx="2" fill="#451a03" stroke="#78350f" strokeWidth="1" />
          <rect x="80" y="94" width="24" height="20" rx="2" fill="#451a03" stroke="#78350f" strokeWidth="1" />
          <rect x="52" y="118" width="24" height="20" rx="2" fill="#451a03" stroke="#78350f" strokeWidth="1" />
          <rect x="80" y="118" width="24" height="20" rx="2" fill="#451a03" stroke="#78350f" strokeWidth="1" />
          <rect x="25" y="146" width="110" height="16" rx="3" fill="rgba(0,0,0,0.4)" />
          <text x="32" y="157" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 40 g</text>
          <text x="128" y="157" fill="#fef08a" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹50</text>
        </svg>
      );

    case 'noodles':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="noodGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          <rect x="15" y="20" width="130" height="160" rx="12" fill="url(#noodGrad)" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="28" cy="35" r="4" fill="#22c55e" />
          <text x="80" y="58" fill="#78350f" fontSize="12" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">QuickNoodles</text>
          <text x="80" y="70" fill="#991b1b" fontSize="8" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">MASALA MAGIC</text>
          {/* Bowl illustration */}
          <path d="M45 120 Q80 155 115 120 Z" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1.5" />
          <ellipse cx="80" cy="120" rx="35" ry="12" fill="#fef08a" />
          <path d="M55 120 Q65 110 75 120 T95 120" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
          <rect x="25" y="152" width="110" height="18" rx="4" fill="#78350f" />
          <text x="32" y="164" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 70 g</text>
          <text x="128" y="164" fill="#fef08a" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹14</text>
        </svg>
      );

    case 'spice':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spiceGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <rect x="18" y="15" width="124" height="170" rx="10" fill="url(#spiceGrad)" stroke="#34d399" strokeWidth="1.5" />
          <circle cx="30" cy="30" r="3.5" fill="#22c55e" />
          <text x="80" y="52" fill="#ffffff" fontSize="12" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">EverFresh</text>
          <text x="80" y="65" fill="#fef08a" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">TURMERIC POWDER</text>
          {/* Golden spice heap */}
          <path d="M50 128 Q80 88 110 128 Z" fill="#eab308" />
          <ellipse cx="80" cy="128" rx="30" ry="10" fill="#ca8a04" />
          <rect x="26" y="150" width="108" height="18" rx="4" fill="rgba(0,0,0,0.3)" />
          <text x="32" y="162" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 100 g</text>
          <text x="128" y="162" fill="#fef08a" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹34</text>
        </svg>
      );

    case 'rice':
      return (
        <svg viewBox="0 0 160 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="riceGrad" x1="0" y1="0" x2="160" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5f5f4" />
              <stop offset="100%" stopColor="#e7e5e4" />
            </linearGradient>
          </defs>
          <rect x="18" y="15" width="124" height="170" rx="8" fill="url(#riceGrad)" stroke="#a8a29e" strokeWidth="1.5" />
          <circle cx="30" cy="30" r="3.5" fill="#22c55e" />
          <text x="80" y="54" fill="#44403c" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="serif">Annapurna</text>
          <text x="80" y="66" fill="#78716c" fontSize="7" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">PURE BASMATI RICE</text>
          {/* Rice grains */}
          <ellipse cx="70" cy="115" rx="8" ry="3" fill="#ffffff" stroke="#d6d3d1" strokeWidth="1" transform="rotate(30 70 115)" />
          <ellipse cx="90" cy="115" rx="8" ry="3" fill="#ffffff" stroke="#d6d3d1" strokeWidth="1" transform="rotate(-30 90 115)" />
          <ellipse cx="80" cy="125" rx="8" ry="3" fill="#ffffff" stroke="#d6d3d1" strokeWidth="1" transform="rotate(10 80 125)" />
          <rect x="26" y="150" width="108" height="18" rx="4" fill="#44403c" />
          <text x="32" y="162" fill="#ffffff" fontSize="7" fontFamily="monospace">Net Qty: 1 kg</text>
          <text x="128" y="162" fill="#fef08a" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="end">₹165</text>
        </svg>
      );
  }
};

export const PackageShowcase: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<SampleProduct>(SAMPLE_PRODUCTS[0]);

  return (
    <section id="sample-commodities" className="w-full py-12 sm:py-16 border-t border-slate-200/80 bg-white/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 text-left">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-mono tracking-widest uppercase text-blue-600 font-semibold">
                PACKAGE CATALOGUE · DEMONSTRATION ASSETS
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                8 Mandatory LMPC Checks
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 font-editorial">
              Sample Packaged Commodities
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Fictional package demonstrations illustrating how physical labels map to deterministic compliance evidence.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span>Click any package to inspect extracted facts</span>
          </div>
        </div>

        {/* 8 Product Thumbnails Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-8">
          {SAMPLE_PRODUCTS.map((prod) => {
            const isSelected = selectedProduct.id === prod.id;
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => setSelectedProduct(prod)}
                className={`p-2.5 rounded-2xl transition-all text-center flex flex-col items-center group cursor-pointer border ${
                  isSelected
                    ? 'border-blue-500 bg-white shadow-md ring-2 ring-blue-500/20 -translate-y-1'
                    : 'border-slate-200/80 bg-white/70 hover:bg-white hover:border-slate-300 shadow-2xs'
                }`}
              >
                <div className="w-14 h-18 mb-2 flex items-center justify-center transition-transform group-hover:scale-105">
                  <PackageGraphic type={prod.svgType} className="w-full h-full drop-shadow-xs" />
                </div>
                <span className="text-[11px] font-semibold text-slate-900 font-sans truncate w-full">
                  {prod.name.split(' ')[0]}
                </span>
                <span className="text-[9px] font-mono text-slate-500">
                  {prod.netQty}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Package Deep Dive & Sample Evidence Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
          {/* Left: 3D-Like Package Card */}
          <div className="lg:col-span-4 rounded-3xl p-6 ice-surface border-slate-200 shadow-md bg-white flex flex-col items-center text-center relative overflow-hidden">
            {/* Corner Markers */}
            <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-slate-300 pointer-events-none" />
            <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-slate-300 pointer-events-none" />
            <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-slate-300 pointer-events-none" />
            <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-slate-300 pointer-events-none" />

            <div className="w-36 h-48 my-2 transition-transform duration-300 hover:scale-105">
              <PackageGraphic type={selectedProduct.svgType} className="w-full h-full drop-shadow-md" />
            </div>

            <div className="space-y-1 mt-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-600 font-semibold">
                {selectedProduct.category}
              </span>
              <h3 className="text-lg font-bold text-slate-900 font-sans">
                {selectedProduct.name}
              </h3>
              <p className="text-xs font-mono text-slate-500">
                Net Qty: {selectedProduct.netQty} · {selectedProduct.mrp}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 w-full flex items-center justify-between text-[11px] font-mono text-slate-600">
              <span>Origin: {selectedProduct.country}</span>
              <span className="text-emerald-700 font-semibold">✓ 8/8 Declared</span>
            </div>
          </div>

          {/* Right: Sample Label Evidence (What PikAI Reads) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
              <div className="flex items-center gap-2">
                <IconCrosshair size={14} className="text-blue-600" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
                  Sample Label Evidence (What PikAI Reads)
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Rule 6 Verifiable Facts
              </span>
            </div>

            {/* 8 Fact Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Fact 1: MRP */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-001 · MRP / Sale Price</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-xs font-mono font-semibold text-slate-900">
                  {selectedProduct.mrp}
                </div>
              </div>

              {/* Fact 2: Net Quantity */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-002 · Net Quantity</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-xs font-mono font-semibold text-slate-900">
                  Net Quantity: {selectedProduct.netQty}
                </div>
              </div>

              {/* Fact 3: Product Name */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-003 · Generic Product Name</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-xs font-mono font-semibold text-slate-900 truncate">
                  {selectedProduct.name}
                </div>
              </div>

              {/* Fact 4: Manufacturer */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-004 · Manufacturer / Packer</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-[11px] font-mono text-slate-900 line-clamp-1">
                  {selectedProduct.manufacturer}
                </div>
              </div>

              {/* Fact 5: Consumer Care */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-005 · Consumer-Care Info</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-[11px] font-mono text-slate-900 truncate">
                  {selectedProduct.careContact}
                </div>
              </div>

              {/* Fact 6: Origin */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-006 · Country of Origin</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-xs font-mono font-semibold text-slate-900">
                  Country of Origin: {selectedProduct.country}
                </div>
              </div>

              {/* Fact 7: Dates */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-007 · Date Declaration</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-[11px] font-mono text-slate-900 truncate">
                  {selectedProduct.dates}
                </div>
              </div>

              {/* Fact 8: Unit Sale Price */}
              <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-blue-700">LMPC-008 · Unit Sale Price</span>
                  <span className="text-emerald-700 font-bold">PASS</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-xs font-mono font-semibold text-slate-900">
                  Unit Sale Price: {selectedProduct.unitSalePrice}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
