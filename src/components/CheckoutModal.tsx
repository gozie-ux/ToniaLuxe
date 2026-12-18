import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  DELIVERY_OPTIONS,
  FREE_SHIPPING_THRESHOLD,
  formatNaira,
  PROMO_CODES,
  STORE_CONTACT,
} from '../data/products';
import { createOrder, upsertUserProfile } from '../lib/storeService';
import {
  CartItem,
  DeliveryMethod,
  OrderRecord,
  PaymentMethod,
  PaymentStatus,
  UserProfile,
} from '../types/store';
import { SafeImage } from './SafeImage';

interface CheckoutModalProps {
  isOpen: boolean;
  user: User | null;
  profile: UserProfile | null;
  items: CartItem[];
  promoCode: string;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onOrderComplete: (order: OrderRecord) => void;
  onViewOrders: () => void;
}

export function CheckoutModal({
  isOpen,
  user,
  profile,
  items,
  promoCode,
  onClose,
  onSignIn,
  onOrderComplete,
  onViewOrders,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('Lagos');
  const [stateName, setStateName] = useState('Lagos');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('express_lagos');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card_demo');

  // Demo card inputs (NEVER stored in Firestore or logged)
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setConfirmedOrder(null);
      if (profile || user) {
        setCustomerName(profile?.displayName || user?.displayName || '');
        setCustomerPhone(profile?.phone || '');
        setShippingAddress(profile?.defaultAddress || '');
        setCity(profile?.city || 'Lagos');
        setStateName(profile?.state || 'Lagos');
        setCardHolder(profile?.displayName || user?.displayName || '');
      }
    }
  }, [isOpen, profile, user]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = activePromo ? Math.round(subtotal * activePromo.discountRate) : 0;
  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) ?? DELIVERY_OPTIONS[0];
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingFee =
    deliveryMethod === 'boutique_pickup' || qualifiesFreeShipping ? 0 : selectedDelivery.fee;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (customerPhone.trim().length < 6) {
      setError('Please provide a valid phone number for courier contact.');
      return;
    }
    if (deliveryMethod !== 'boutique_pickup' && shippingAddress.trim().length < 5) {
      setError('Please enter a complete delivery street address.');
      return;
    }
    if (paymentMethod === 'card_demo') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setError('Please enter at least 12 digits for the demo card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setError('Enter card expiry as MM/YY.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setError('Enter a 3 or 4 digit security code.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const addressToSave =
        deliveryMethod === 'boutique_pickup'
          ? STORE_CONTACT.boutiqueAddress
          : shippingAddress.trim();

      const last4 =
        paymentMethod === 'card_demo' ? cardNumber.replace(/\D/g, '').slice(-4) : '0000';
      const refCode =
        paymentMethod === 'card_demo'
          ? `DEMO-CARD-${last4}-${Date.now().toString().slice(-4)}`
          : paymentMethod === 'bank_transfer'
            ? `TRF-TLP-${Date.now().toString().slice(-6)}`
            : `POD-TLP-${Date.now().toString().slice(-6)}`;

      const paymentStatus: PaymentStatus =
        paymentMethod === 'card_demo' ? 'authorized_demo' : 'pending_verification';

      const order = await createOrder({
        customerName: customerName.trim(),
        customerEmail: user.email || '',
        customerPhone: customerPhone.trim(),
        shippingAddress: addressToSave,
        city: deliveryMethod === 'boutique_pickup' ? 'Victoria Island' : city.trim(),
        state: deliveryMethod === 'boutique_pickup' ? 'Lagos' : stateName.trim(),
        deliveryMethod,
        paymentMethod,
        paymentStatus,
        paymentReference: refCode,
        subtotal,
        shippingFee,
        discount,
        total,
        promoCode: activePromo ? promoCode.toUpperCase() : '',
        notes: notes.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          title: item.title,
          size: item.size,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          image: item.image,
        })),
      });

      // Save customer defaults for faster future checkout
      await upsertUserProfile(user.uid, {
        displayName: customerName.trim(),
        email: user.email || '',
        phone: customerPhone.trim(),
        defaultAddress:
          deliveryMethod === 'boutique_pickup'
            ? profile?.defaultAddress || ''
            : shippingAddress.trim(),
        city: deliveryMethod === 'boutique_pickup' ? profile?.city || 'Lagos' : city.trim(),
        state: deliveryMethod === 'boutique_pickup' ? profile?.state || 'Lagos' : stateName.trim(),
      });

      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setConfirmedOrder(order);
      onOrderComplete(order);
    } catch (err) {
      console.error(err);
      setError('Unable to complete order right now. Please verify your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E8E5DF] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#9A7416]" strokeWidth={1.8} />
            <h2 className="font-serif text-2xl text-[#0A0A0A]">Secure Checkout</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Post-order confirmation view */}
        {confirmedOrder ? (
          <div className="p-8 sm:p-12 max-w-2xl mx-auto text-center">
            <CheckCircle2 className="w-12 h-12 text-[#2D6A4F] mx-auto mb-4" strokeWidth={1.5} />
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#9A7416] mb-1">
              Order Received
            </p>
            <h3 className="font-serif text-3xl sm:text-4xl text-[#0A0A0A]">
              Order {confirmedOrder.orderNumber} Confirmed
            </h3>
            <p className="text-sm text-[#52504C] mt-3 leading-relaxed">
              Thank you, {confirmedOrder.customerName}. A receipt summary has been saved to your
              Tonia Luxe Prestige account for order tracking.
            </p>

            <div className="mt-7 bg-[#F7F6F3] border border-[#E8E5DF] p-6 text-left space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#625F58]">Reference</span>
                <span className="font-medium text-[#141413] tabular-nums">
                  {confirmedOrder.paymentReference}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#625F58]">Delivery To</span>
                <span className="font-medium text-[#141413] text-right max-w-[60%]">
                  {confirmedOrder.shippingAddress}, {confirmedOrder.city}, {confirmedOrder.state}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#625F58]">Total Amount</span>
                <span className="font-semibold text-[#0A0A0A] tabular-nums">
                  {formatNaira(confirmedOrder.total)}
                </span>
              </div>

              {confirmedOrder.paymentMethod === 'bank_transfer' && (
                <div className="mt-4 pt-4 border-t border-[#E8E5DF] text-xs text-[#52504C] space-y-1">
                  <p className="font-semibold text-[#141413]">Bank Transfer Instructions</p>
                  <p>Bank: {STORE_CONTACT.bankDetails.bankName}</p>
                  <p>Account Name: {STORE_CONTACT.bankDetails.accountName}</p>
                  <p className="tabular-nums">
                    Account Number: {STORE_CONTACT.bankDetails.accountNumber}
                  </p>
                  <p>Include reference {confirmedOrder.orderNumber} in your transfer narration.</p>
                </div>
              )}

              {confirmedOrder.paymentMethod === 'card_demo' && (
                <div className="mt-4 pt-4 border-t border-[#E8E5DF] text-xs text-[#625F58]">
                  Demo checkout completed. No real card was charged. Connect live Paystack or
                  Flutterwave keys when launching publicly.
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
                className="px-7 py-3 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer"
              >
                Track My Order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-7 py-3 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : !user ? (
          /* Sign-in gate to tie orders securely to verified Google account */
          <div className="p-8 sm:p-14 max-w-lg mx-auto text-center">
            <ShieldCheck className="w-10 h-10 text-[#C69C2D] mx-auto mb-4" strokeWidth={1.4} />
            <h3 className="font-serif text-3xl text-[#0A0A0A] mb-3">
              Sign In to Complete Your Order
            </h3>
            <p className="text-sm text-[#625F58] leading-relaxed mb-7">
              For buyer protection and live order tracking, Tonia Luxe Prestige links every order
              to your verified account. Your shopping bag ({items.length} item
              {items.length === 1 ? '' : 's'}) is safely preserved.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                setSigningIn(true);
                setError('');
                try {
                  await onSignIn();
                } catch {
                  setError('Sign-in was cancelled or blocked. Please try again.');
                } finally {
                  setSigningIn(false);
                }
              }}
              className="w-full h-12 bg-[#0A0A0A] hover:bg-[#232220] text-white text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer disabled:opacity-60"
            >
              {signingIn ? 'Connecting...' : 'Continue with Google'}
            </button>
            {error && <p className="text-xs text-[#A8201A] mt-3">{error}</p>}
          </div>
        ) : (
          /* Full checkout form + summary */
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr]">
            {/* Left column */}
            <div className="p-6 sm:p-8 lg:p-10 space-y-8 border-b lg:border-b-0 lg:border-r border-[#E8E5DF]">
              <section className="space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#0A0A0A]">
                  1. Contact &amp; Recipient
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs text-[#625F58] mb-1.5">Full Name</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs text-[#625F58] mb-1.5">Phone Number</span>
                    <input
                      type="tel"
                      required
                      maxLength={30}
                      placeholder="+234 801 234 5678"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </label>
                </div>
                <p className="text-xs text-[#625F58]">
                  Order receipt will be linked to <span className="text-[#141413] font-medium">{user.email}</span>
                </p>
              </section>

              <section className="space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#0A0A0A]">
                  2. Delivery Option
                </h3>
                <div className="space-y-2.5">
                  {DELIVERY_OPTIONS.map((opt) => {
                    const effectiveFee =
                      opt.id === 'boutique_pickup' || qualifiesFreeShipping ? 0 : opt.fee;
                    const active = deliveryMethod === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between p-4 border cursor-pointer transition-colors ${
                          active
                            ? 'border-[#0A0A0A] bg-[#FAFAF8]'
                            : 'border-[#E8E5DF] hover:border-[#B5AFA5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="delivery"
                            checked={active}
                            onChange={() => setDeliveryMethod(opt.id)}
                            className="accent-[#0A0A0A]"
                          />
                          <div>
                            <span className="block text-sm font-medium text-[#141413]">
                              {opt.label}
                            </span>
                            <span className="text-xs text-[#625F58]">{opt.eta}</span>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-[#141413] tabular-nums">
                          {effectiveFee === 0 ? 'Free' : formatNaira(effectiveFee)}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {deliveryMethod !== 'boutique_pickup' ? (
                  <div className="space-y-4 pt-2">
                    <label className="block">
                      <span className="block text-xs text-[#625F58] mb-1.5">Street Address</span>
                      <input
                        type="text"
                        required
                        maxLength={300}
                        placeholder="House number, street, apartment or estate"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="block text-xs text-[#625F58] mb-1.5">City</span>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-xs text-[#625F58] mb-1.5">State</span>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-[#F7F6F3] text-xs text-[#52504C]">
                    Pickup Location: <strong className="text-[#141413]">{STORE_CONTACT.boutiqueAddress}</strong>
                    <br />
                    {STORE_CONTACT.hours}
                  </div>
                )}

                <label className="block">
                  <span className="block text-xs text-[#625F58] mb-1.5">
                    Gift Note or Delivery Instructions (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={300}
                    placeholder="Complimentary handwritten gift card message..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </label>
              </section>

              <section className="space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#0A0A0A]">
                  3. Payment Method
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'card_demo' as PaymentMethod, label: 'Debit / Credit Card', icon: CreditCard },
                    { id: 'bank_transfer' as PaymentMethod, label: 'Bank Transfer', icon: Building2 },
                    { id: 'pay_on_delivery' as PaymentMethod, label: 'Pay on Delivery', icon: Truck },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`p-3.5 border text-left flex flex-col gap-2 transition-colors cursor-pointer ${
                        paymentMethod === id
                          ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                          : 'border-[#E8E5DF] bg-white text-[#141413] hover:border-[#0A0A0A]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                      <span className="text-xs font-medium">{label}</span>
                    </button>
                  ))}
                </div>

                {paymentMethod === 'card_demo' && (
                  <div className="p-4 bg-[#F7F6F3] border border-[#E8E5DF] space-y-3">
                    <p className="text-[11px] text-[#625F58]">
                      Demo payment preview — no real charge occurs and card numbers are never stored.
                    </p>
                    <input
                      type="text"
                      placeholder="Name on card"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="5399 8300 0000 1234"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A] tabular-nums"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-white border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A] tabular-nums"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        placeholder="CVV"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-white border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A] tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'bank_transfer' && (
                  <div className="p-4 bg-[#F7F6F3] border border-[#E8E5DF] text-xs text-[#52504C] space-y-1">
                    <p className="font-semibold text-[#141413]">Direct Transfer Account</p>
                    <p>{STORE_CONTACT.bankDetails.bankName} · {STORE_CONTACT.bankDetails.accountName}</p>
                    <p className="tabular-nums font-medium text-[#141413]">
                      Account: {STORE_CONTACT.bankDetails.accountNumber}
                    </p>
                    <p>Orders are dispatched immediately once transfer is confirmed.</p>
                  </div>
                )}

                {paymentMethod === 'pay_on_delivery' && (
                  <div className="p-4 bg-[#F7F6F3] border border-[#E8E5DF] text-xs text-[#52504C]">
                    Available within Lagos Island and Mainland. Our dispatch concierge will call to
                    confirm delivery before setting out.
                  </div>
                )}
              </section>
            </div>

            {/* Right column: Summary */}
            <aside className="bg-[#FAFAF8] p-6 sm:p-8 lg:p-10 flex flex-col">
              <h3 className="font-serif text-2xl text-[#0A0A0A] mb-5">Order Summary</h3>
              <ul className="space-y-4 pb-6 border-b border-[#E8E5DF]">
                {items.map((item) => (
                  <li key={item.itemKey} className="flex items-center gap-3.5">
                    <div className="w-16 h-20 bg-[#F7F6F3] shrink-0 overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#141413] truncate">{item.title}</p>
                      <p className="text-xs text-[#625F58]">
                        {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#141413] tabular-nums">
                      {formatNaira(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="py-5 space-y-2.5 text-sm tabular-nums border-b border-[#E8E5DF]">
                <div className="flex justify-between text-[#625F58]">
                  <span>Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#2D6A4F]">
                    <span>Privilege ({promoCode})</span>
                    <span>−{formatNaira(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#625F58]">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'Free' : formatNaira(shippingFee)}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline py-5 tabular-nums">
                <span className="text-sm font-medium text-[#141413]">Total Due</span>
                <span className="font-serif text-3xl font-semibold text-[#0A0A0A]">
                  {formatNaira(total)}
                </span>
              </div>

              {error && (
                <p className="text-xs text-[#A8201A] bg-[#FDECEA] px-3.5 py-2.5 mb-4">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full h-12 bg-[#0A0A0A] hover:bg-[#232220] text-white text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Placing Order...' : `Confirm Order · ${formatNaira(total)}`}
              </button>

              <p className="text-[11px] text-[#625F58] text-center mt-4 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#9A7416]" />
                <span>Protected by Firebase Auth &amp; Firestore security rules</span>
              </p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
