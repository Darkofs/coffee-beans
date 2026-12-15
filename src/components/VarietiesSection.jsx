import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Coffee, ShieldCheck, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import { GRIND_OPTIONS, PRODUCTS } from '../data/coffeeData';
import MagneticButton from './MagneticButton';
import MaskedReveal from './MaskedReveal';

function ProductCard({ product, onAddToCart }) {
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [selectedGrindIdx, setSelectedGrindIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const weightObj = product.weights[selectedWeightIdx];
  const grindObj = GRIND_OPTIONS[selectedGrindIdx];

  const handleAdd = () => {
    onAddToCart({
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      image: product.image,
      weight: weightObj.label,
      price: weightObj.price,
      grind: grindObj.label,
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

          {/* Format Selector: Whole Beans or Coffee Powder */}
          <div className="mt-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700] shrink-0">
                Format
              </span>
              <span className="text-xs font-semibold text-[#F5EFE6] truncate text-right">{grindObj.desc}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {GRIND_OPTIONS.map((g, idx) => {
                const active = selectedGrindIdx === idx;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGrindIdx(idx)}
                    className={`py-2.5 px-3 rounded-xl border text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      active
                        ? 'bg-[#D4AF37]/22 border-[#D4AF37] text-white shadow-[0_0_16px_rgba(212,175,55,0.25)]'
                        : 'bg-[#1A0F0A]/55 border-[#D4AF37]/25 text-white hover:border-[#D4AF37]/55'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />}
                    <span className="text-sm font-bold leading-tight">{g.label}</span>
                  </button>
                );
              })}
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
        {/* Section Intro */}
        <div className="text-center max-w-3xl mx-auto mb-8 lg:mb-10">
          <MaskedReveal>
            <span className="font-track text-xs sm:text-sm uppercase tracking-[0.35em] text-[#D4AF37]">
              03 • Flagship Varieties
            </span>
          </MaskedReveal>
          <MaskedReveal delay={0.06}>
            <h2 className="mt-2 font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white">
              Two Signature{' '}
              <span className="text-gold-gradient">Estate Roasts</span>
            </h2>
          </MaskedReveal>
          <MaskedReveal delay={0.12}>
            <p className="mt-2.5 text-base sm:text-lg font-medium text-[#F5EFE6]">
              Available as 100% pure whole coffee beans or freshly milled coffee powder—roasted to order in micro-batches to lock in rich crema oils.
            </p>
          </MaskedReveal>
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
