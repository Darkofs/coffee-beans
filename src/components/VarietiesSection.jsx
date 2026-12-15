import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Check, Coffee, ShieldCheck, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import { PRODUCTS } from '../data/coffeeData';
import MagneticButton from './MagneticButton';
import MaskedReveal from './MaskedReveal';

function ProductCard({ product, onAddToCart }) {
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const weightObj = product.weights[selectedWeightIdx];

  const handleAdd = () => {
    onAddToCart({
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      image: product.image,
      weight: weightObj.label,
      price: weightObj.price,
      grind: product.cartGrind,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="glass-mocha rounded-3xl overflow-hidden gold-glow-hover flex flex-col lg:flex-row min-w-0"
    >
      {/* Left: Luxury Tin Photography */}
      <div className="relative h-52 lg:h-auto lg:w-52 xl:w-56 shrink-0 overflow-hidden bg-[#1A0F0A]">
        <img
          src={product.image}
          alt={`${product.name} — ${product.subtitle}`}
          width={800}
          height={800}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A]/90 via-transparent to-[#1A0F0A]/45 lg:bg-gradient-to-r lg:from-transparent lg:to-[#2E1B12]/70" />

        {/* Overlay Badges */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap lg:flex-col items-start justify-between gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A0F0A]/90 backdrop-blur-md border border-[#D4AF37]/50 text-[11px] font-track font-bold uppercase tracking-[0.1em] text-[#FFF3C4] max-w-full leading-tight">
            <Sparkles className="w-3 h-3 text-[#FFD700] shrink-0" />
            <span>{product.tag}</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-[#1A0F0A]/90 backdrop-blur-md border border-[#D4AF37]/35 text-[11px] font-track font-bold uppercase tracking-[0.1em] text-white whitespace-nowrap">
            {product.caffeineRating}
          </span>
        </div>

        {/* Bottom Roast Label on Desktop Photo */}
        <div className="hidden lg:block absolute bottom-3.5 left-3.5 right-3.5">
          <div className="text-[11px] font-track font-bold uppercase tracking-[0.16em] text-[#FFD700]">
            Roast Profile
          </div>
          <div className="text-xs sm:text-sm font-bold text-white leading-tight mt-0.5">
            {product.roastLevel}
          </div>
        </div>
      </div>

      {/* Right: Product Info + Configurator + CTA */}
      <div className="flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3">
        <div>
          {/* Title & Price */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700] truncate">
                {product.origin}
              </div>
              <h3 className="mt-0.5 font-serif italic font-bold text-3xl sm:text-[2.1rem] text-white leading-tight">
                {product.name}
              </h3>
              <p className="font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFF3C4]">
                {product.subtitle}
              </p>
            </div>

            <div className="text-right shrink-0">
              <div className="font-serif italic font-bold text-3xl sm:text-[2.15rem] text-gold-gradient leading-none">
                ₹{weightObj.price.toLocaleString('en-IN')}
              </div>
              <div className="text-xs font-semibold text-[#F5EFE6] mt-1">
                {weightObj.label} • {weightObj.cups}
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-sm font-medium text-[#F5EFE6] leading-relaxed">
            {product.profile}
          </p>

          {/* Tasting Notes Pills */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.tastingNotes.map((note) => (
              <span
                key={note}
                className="px-3 py-0.5 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/35 text-xs font-semibold text-[#FFF3C4]"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Sensory Bars */}
          <div className="mt-3 grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#1A0F0A]/65 border border-[#D4AF37]/20">
            <div>
              <div className="flex justify-between text-[11px] font-track font-bold uppercase tracking-[0.1em] text-[#F5EFE6]">
                <span>Crema</span>
                <span className="text-[#FFD700]">{product.cremaRating}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#2E1B12] overflow-hidden">
                <div
                  className="h-full bg-gold-gradient rounded-full"
                  style={{ width: `${product.cremaRating}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-track font-bold uppercase tracking-[0.1em] text-[#F5EFE6]">
                <span>Body</span>
                <span className="text-[#FFD700]">{product.bodyRating}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#2E1B12] overflow-hidden">
                <div
                  className="h-full bg-gold-gradient rounded-full"
                  style={{ width: `${product.bodyRating}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-track font-bold uppercase tracking-[0.1em] text-[#F5EFE6]">
                <span>Acidity</span>
                <span className="text-[#FFF3C4]">{product.acidityRating}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#2E1B12] overflow-hidden">
                <div
                  className="h-full bg-[#F3E5AB]/85 rounded-full"
                  style={{ width: `${product.acidityRating}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Weight Selector */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                Weight
              </span>
              <span className="text-xs font-semibold text-[#F5EFE6] lg:hidden">{product.roastLevel}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {product.weights.map((w, idx) => {
                const active = selectedWeightIdx === idx;
                return (
                  <button
                    key={w.label}
                    type="button"
                    onClick={() => setSelectedWeightIdx(idx)}
                    className={`py-2 px-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37]/22 border-[#D4AF37] text-white shadow-[0_0_16px_rgba(212,175,55,0.25)]'
                        : 'bg-[#1A0F0A]/55 border-[#D4AF37]/25 text-white hover:border-[#D4AF37]/55'
                    }`}
                  >
                    <div className="text-sm font-bold leading-tight">{w.label}</div>
                    <div className="text-xs font-semibold text-[#FFF3C4]">₹{w.price}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedicated Pure Format: Coffee Beans Only / Coffee Powder Only */}
          <div className="mt-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700] shrink-0">
                Format
              </span>
              <span className="text-xs font-semibold text-[#F5EFE6] truncate text-right">
                {product.formatDesc}
              </span>
            </div>
            <div className="w-full py-2.5 px-3.5 rounded-xl border bg-[#D4AF37]/20 border-[#D4AF37] text-[#FFF3C4] flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">{product.formatLabel}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFF3C4]">
                <Check className="w-4 h-4 text-[#FFD700]" />
                <span>{product.formatBadge}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Add to Bag CTA */}
        <div className="pt-1">
          <MagneticButton
            variant="gold"
            wiggle
            onClick={handleAdd}
            className="w-full py-3.5 px-5 text-xs sm:text-sm font-bold uppercase tracking-[0.2em]"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Add to Bag — ₹{weightObj.price.toLocaleString('en-IN')}</span>
              </>
            )}
          </MagneticButton>
          <p className="mt-2.5 text-center text-xs sm:text-[13px] font-medium text-[#F5EFE6] flex items-start justify-center gap-1.5 leading-snug">
            <Coffee className="w-4 h-4 text-[#FFD700] shrink-0 mt-0.5" />
            <span>{product.brewTips}</span>
          </p>
        </div>
      </div>
    </motion.article>
  );
}

export default function VarietiesSection({ onAddToCart }) {
  return (
    <section
      id="varieties"
      className="relative py-14 lg:py-20 bg-gradient-to-b from-[#1A0F0A] via-[#24150E] to-[#1A0F0A] overflow-hidden"
    >
      {/* Subtle Ambient Gold Aura */}
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-[680px] h-[380px] rounded-full bg-[#D4AF37]/5 blur-[150px] pointer-events-none" />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-20">
        {/* Editorial Split-Screen Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10 lg:mb-14 pb-10 border-b border-[#D4AF37]/15">
          {/* Left: Left-Aligned Typography & Direct CTAs */}
          <div className="lg:col-span-6 text-left">
            <MaskedReveal>
              <span className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-[#FFD700]">
                03 • Flagship Varieties
              </span>
            </MaskedReveal>
            <MaskedReveal delay={0.06}>
              <h2 className="mt-2 font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05]">
                Two Signature{' '}
                <span className="text-gold-gradient">Estate Roasts</span>
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.12}>
              <p className="mt-4 text-base sm:text-lg font-medium text-[#F5EFE6] leading-relaxed max-w-xl">
                Millennium Royal is offered strictly as 100% pure whole coffee beans, and Millennium
                Parchment as 100% pure freshly milled coffee powder—sealed in matte-black &amp; gold
                batches with zero added ingredients.
              </p>
            </MaskedReveal>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <MagneticButton
                variant="gold"
                onClick={() => {
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-7 py-3.5 text-xs sm:text-sm uppercase tracking-[0.2em]"
              >
                <span>Shop Estate Lots</span>
                <ArrowDownRight className="w-4 h-4" />
              </MagneticButton>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D4AF37]/30 bg-[#1A0F0A]/70 text-xs sm:text-sm font-semibold text-[#FFF3C4]">
                <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Pure Beans &amp; Fresh Powder Only</span>
              </span>
            </div>
          </div>

          {/* Right: Matte-Black & Gold Packaging Mockup Showcase */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/35 bg-[#1A0F0A] shadow-[0_24px_70px_rgba(0,0,0,0.7)] aspect-[4/3] lg:aspect-[16/11]"
            >
              <img
                src="/images/editorial-packaging.webp"
                alt="Coffee Beans By Millennium matte-black and brushed metallic gold canister and coffee pouch on basalt stone"
                width={1152}
                height={864}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A]/85 via-transparent to-[#1A0F0A]/20" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-[#1A0F0A]/90 backdrop-blur-md border border-[#D4AF37]/45 font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFF3C4]">
                  Matte-Black &amp; Gold Edition
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#FFD700] drop-shadow">
                  250g • 500g • 1kg Lots
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Horizontal Split Product Cards Grid */}
        <div
          id="shop"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
        >
          {PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        {/* Trust & Freshness Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
            <Sparkles className="w-5 h-5 text-[#FFD700] shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">Roasted Within 48 Hours</div>
              <div className="text-xs sm:text-sm font-medium text-[#F5EFE6]">Peak crema guarantee</div>
            </div>
          </div>
          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
            <Truck className="w-5 h-5 text-[#FFD700] shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">Complimentary Shipping</div>
              <div className="text-xs sm:text-sm font-medium text-[#F5EFE6]">Free Pan-India above ₹1,500</div>
            </div>
          </div>
          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#FFD700] shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">100% Traceable Lots</div>
              <div className="text-xs sm:text-sm font-medium text-[#F5EFE6]">Kerala &amp; Tamil Nadu</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
