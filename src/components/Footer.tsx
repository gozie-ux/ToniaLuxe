import { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Instagram, Mail, Phone, ShieldCheck } from 'lucide-react';
import { BRAND_LOGO_FOIL, STORE_CONTACT } from '../data/products';
import { subscribeNewsletter } from '../lib/storeService';
import { InfoModalType } from './InfoModal';
import { SafeImage } from './SafeImage';

interface FooterProps {
  user: User | null;
  onOpenInfo: (type: InfoModalType) => void;
  onOpenAccount: () => void;
}

export function Footer({ user, onOpenInfo, onOpenAccount }: FooterProps) {
  const [email, setEmail] = useState(user?.email || '');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) return;
    if (user) {
      await subscribeNewsletter(user.uid, trimmed).catch(() => {});
    }
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-[#E8E5DF] text-[#141413]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10">
          {/* Column 1: Order Info */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] mb-4">
              Order Info
            </h3>
            <ul className="space-y-2.5 text-sm text-[#625F58]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('shipping')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Shipping &amp; Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Track My Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Company */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] mb-4">
              Maison
            </h3>
            <ul className="space-y-2.5 text-sm text-[#625F58]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('about')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('about')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Our Boutique
                </button>
              </li>
              <li>
                <a href="#shop" className="hover:text-[#0A0A0A] transition-colors">
                  Shop Collection
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] mb-4">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[#625F58]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Terms of Use
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-[#625F58]">
              <li>
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{STORE_CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${STORE_CONTACT.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{STORE_CONTACT.phone}</span>
                </a>
              </li>
              <li className="pt-1 flex items-center gap-3">
                <a
                  href="#maison"
                  aria-label="Instagram"
                  className="w-8 h-8 border border-[#E8E5DF] hover:border-[#0A0A0A] flex items-center justify-center text-[#141413] transition-colors"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.6} />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Private List */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] mb-4">
              Private List
            </h3>
            <p className="text-xs text-[#625F58] leading-relaxed mb-3">
              Receive early invitations to seasonal oud releases and code <strong className="text-[#141413]">PRESTIGE10</strong>.
            </p>
            {subscribed ? (
              <p className="text-xs text-[#2D6A4F] flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5" />
                <span>You are on the private list.</span>
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-0 border border-[#E8E5DF] focus-within:border-[#0A0A0A]">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="flex-1 min-w-0 h-10 px-3 text-xs bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 h-10 bg-[#0A0A0A] text-white text-[11px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#F2EFEA] flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#625F58]">
          <div className="flex items-center gap-4">
            <SafeImage
              src={BRAND_LOGO_FOIL}
              alt="Tonia Luxe Prestige"
              className="w-16 h-auto object-contain shrink-0"
            />
            <div>
              <p className="text-[#141413] font-medium">© {new Date().getFullYear()} Tonia Luxe Prestige</p>
              <p className="text-[#625F58] mt-0.5">All rights reserved.</p>
            </div>
          </div>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A7416]" strokeWidth={1.6} />
            <span>Authentic Batch-Verified Fragrances · Secure Online Ordering</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
