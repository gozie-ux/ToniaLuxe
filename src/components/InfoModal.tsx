import { useEffect } from 'react';
import { X } from 'lucide-react';
import { STORE_CONTACT } from '../data/products';

export type InfoModalType = 'shipping' | 'terms' | 'privacy' | 'about' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

const CONTENT: Record<Exclude<InfoModalType, null>, { title: string; paragraphs: string[] }> = {
  shipping: {
    title: 'Shipping & Returns',
    paragraphs: [
      'Same-day express delivery is available across Lagos Island and Mainland for orders placed before 2:00 PM WAT. Nationwide insured courier delivery reaches Abuja, Port Harcourt, Enugu, and major cities within 2–4 business days.',
      'All orders over ₦150,000 qualify for complimentary insured shipping. Boutique pickup is available within two hours at our Victoria Island address.',
      'For hygiene and authenticity protection, sealed unopened fragrances may be exchanged within 7 days of delivery. Contact our concierge with your order number if any bottle arrives damaged.',
    ],
  },
  about: {
    title: 'About Tonia Luxe Prestige',
    paragraphs: [
      'Tonia Luxe Prestige was founded on a simple promise: Where Lux Meets Fragrance. Every flacon is blended with high-concentration perfume oils chosen to hold gracefully in warm tropical climates.',
      `Visit our flagship fragrance suite at ${STORE_CONTACT.boutiqueAddress}. Hours: ${STORE_CONTACT.hours}.`,
      `For bridal curation, private gifting, or wholesale enquiries, reach us at ${STORE_CONTACT.email} or ${STORE_CONTACT.phone}.`,
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'We collect only the contact and delivery details necessary to fulfill your fragrance orders and maintain your private order history and wishlist.',
      'Your profile, wishlist, and order history are isolated to your authenticated Google account and protected by strict database access rules. We never sell or share customer data.',
      'Raw card details entered in the demo checkout preview are never transmitted to or stored in our database.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'All prices on Tonia Luxe Prestige are displayed in Nigerian Naira (₦) inclusive of protective luxury packaging.',
      'Orders paid via Direct Bank Transfer are reserved for 24 hours pending confirmation. Once confirmed, dispatch begins immediately.',
      'Promo codes such as PRESTIGE10 apply once per order subtotal prior to delivery fees.',
    ],
  },
};

export function InfoModal({ type, onClose }: InfoModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (type) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [type, onClose]);

  if (!type) return null;
  const info = CONTENT[type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={info.title}
      onClick={onClose}
    >
      <div
        className="bg-white max-w-lg w-full p-8 relative border border-[#E8E5DF]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-[#141413] hover:text-[#9A7416] cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.6} />
        </button>
        <h2 className="font-serif text-3xl text-[#0A0A0A] mb-4 pr-8">{info.title}</h2>
        <div className="space-y-4 text-sm text-[#52504C] leading-relaxed">
          {info.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-7 px-6 py-2.5 bg-[#0A0A0A] text-white text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}
