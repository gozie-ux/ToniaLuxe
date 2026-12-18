import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Heart, LogOut, Package, Shield, Trash2, User as UserIcon, X } from 'lucide-react';
import { ADMIN_EMAIL, formatNaira, PRODUCTS } from '../data/products';
import {
  cancelOrder,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  upsertUserProfile,
} from '../lib/storeService';
import { OrderRecord, OrderStatus, Product, UserProfile } from '../types/store';
import { SafeImage } from './SafeImage';

export type AccountTab = 'orders' | 'wishlist' | 'profile' | 'admin';

interface AccountDrawerProps {
  isOpen: boolean;
  initialTab: AccountTab;
  user: User | null;
  profile: UserProfile | null;
  orders: OrderRecord[];
  wishlistIds: string[];
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefreshOrders: () => Promise<void>;
  onRefreshProfile: () => Promise<void>;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending Confirmation',
  confirmed: 'Confirmed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'text-[#9A7416]',
  confirmed: 'text-[#1D4ED8]',
  dispatched: 'text-[#6D28D9]',
  delivered: 'text-[#2D6A4F]',
  cancelled: 'text-[#A8201A]',
};

export function AccountDrawer({
  isOpen,
  initialTab,
  user,
  profile,
  orders,
  wishlistIds,
  onClose,
  onSignIn,
  onSignOut,
  onRefreshOrders,
  onRefreshProfile,
  onToggleWishlist,
  onSelectProduct,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<AccountTab>(initialTab);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const isAdmin =
    !!user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab === 'admin' && !isAdmin ? 'orders' : initialTab);
      setProfileSavedMsg('');
    }
  }, [isOpen, initialTab, isAdmin]);

  useEffect(() => {
    if (profile || user) {
      setDisplayName(profile?.displayName || user?.displayName || '');
      setPhone(profile?.phone || '');
      setDefaultAddress(profile?.defaultAddress || '');
      setCity(profile?.city || 'Lagos');
      setStateName(profile?.state || 'Lagos');
    }
  }, [profile, user]);

  useEffect(() => {
    if (isOpen && tab === 'admin' && isAdmin) {
      setAdminLoading(true);
      getAllOrdersAdmin()
        .then(setAdminOrders)
        .catch(() => setAdminOrders([]))
        .finally(() => setAdminLoading(false));
    }
  }, [isOpen, tab, isAdmin]);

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

  const wishlistProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileSavedMsg('');
    try {
      await upsertUserProfile(user.uid, {
        displayName,
        email: user.email || '',
        phone,
        defaultAddress,
        city,
        state: stateName,
      });
      await onRefreshProfile();
      setProfileSavedMsg('Profile preferences saved.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Customer Account"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E8E5DF] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#0A0A0A]">
              {user ? user.displayName || 'My Account' : 'Client Account'}
            </h2>
            {user && <p className="text-xs text-[#625F58] truncate max-w-[260px]">{user.email}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account panel"
            className="w-10 h-10 flex items-center justify-center text-[#141413] hover:text-[#9A7416] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-[#E8E5DF] flex items-center gap-5 overflow-x-auto">
          {[
            { id: 'orders' as AccountTab, label: 'Orders', icon: Package },
            { id: 'wishlist' as AccountTab, label: `Wishlist (${wishlistIds.length})`, icon: Heart },
            { id: 'profile' as AccountTab, label: 'Profile', icon: UserIcon },
            ...(isAdmin
              ? [{ id: 'admin' as AccountTab, label: 'Store Admin', icon: Shield }]
              : []),
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`relative py-3.5 text-xs font-medium tracking-[0.06em] uppercase flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id ? 'text-[#0A0A0A]' : 'text-[#625F58] hover:text-[#0A0A0A]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{label}</span>
              {tab === id && <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#0A0A0A]" />}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'wishlist' ? (
            wishlistProducts.length === 0 ? (
              <div className="py-16 text-center">
                <Heart className="w-9 h-9 text-[#C69C2D] mx-auto mb-3" strokeWidth={1.3} />
                <p className="font-serif text-2xl text-[#141413] mb-1">No saved scents yet</p>
                <p className="text-xs text-[#625F58]">
                  Tap the heart icon on any fragrance to save it here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F2EFEA]">
                {wishlistProducts.map((product) => {
                  const defaultSize = product.sizes[product.defaultSizeIndex] ?? product.sizes[0];
                  return (
                    <li key={product.id} className="py-4 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="w-16 h-20 bg-[#F7F6F3] shrink-0 overflow-hidden cursor-pointer"
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-sm font-medium text-[#141413] hover:text-[#9A7416] text-left truncate block cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <p className="text-xs text-[#625F58]">{defaultSize.label}</p>
                        <p className="text-sm font-semibold text-[#141413] mt-1 tabular-nums">
                          {formatNaira(defaultSize.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-[#8E8A82] hover:text-[#A8201A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )
          ) : !user ? (
            <div className="py-14 text-center max-w-xs mx-auto">
              <UserIcon className="w-9 h-9 text-[#C69C2D] mx-auto mb-3" strokeWidth={1.3} />
              <h3 className="font-serif text-2xl text-[#141413] mb-2">
                Sign In to Your Boutique Account
              </h3>
              <p className="text-xs text-[#625F58] leading-relaxed mb-6">
                View past fragrance orders, track deliveries, sync your wishlist, and save delivery
                addresses securely.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full h-11 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="py-16 text-center">
                <Package className="w-9 h-9 text-[#C69C2D] mx-auto mb-3" strokeWidth={1.3} />
                <p className="font-serif text-2xl text-[#141413] mb-1">No orders yet</p>
                <p className="text-xs text-[#625F58]">
                  Once you place an order, receipts and tracking status will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article key={order.id} className="border border-[#E8E5DF] p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#141413] tabular-nums">
                          {order.orderNumber}
                        </p>
                        <p className="text-[11px] text-[#625F58] tabular-nums">
                          Ref: {order.paymentReference}
                        </p>
                      </div>
                      <span className={`text-xs font-semibold ${STATUS_STYLE[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </div>

                    <ul className="text-xs text-[#52504C] space-y-1 border-t border-b border-[#F2EFEA] py-2.5">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span className="truncate">
                            {item.quantity}× {item.title} ({item.size})
                          </span>
                          <span className="tabular-nums shrink-0">
                            {formatNaira(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A0A0A] tabular-nums">
                        Total: {formatNaira(order.total)}
                      </span>
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await cancelOrder(order.id);
                            await onRefreshOrders();
                          }}
                          className="text-[#A8201A] hover:underline font-medium cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : tab === 'profile' ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <label className="block">
                <span className="block text-xs text-[#625F58] mb-1.5">Full Name</span>
                <input
                  type="text"
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                />
              </label>
              <label className="block">
                <span className="block text-xs text-[#625F58] mb-1.5">Phone Number</span>
                <input
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                />
              </label>
              <label className="block">
                <span className="block text-xs text-[#625F58] mb-1.5">Default Street Address</span>
                <input
                  type="text"
                  maxLength={300}
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs text-[#625F58] mb-1.5">City</span>
                  <input
                    type="text"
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
                    maxLength={80}
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-[#E8E5DF] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full h-11 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Delivery Details'}
              </button>
              {profileSavedMsg && <p className="text-xs text-[#2D6A4F]">{profileSavedMsg}</p>}
            </form>
          ) : (
            /* Store Admin Panel */
            <div className="space-y-4">
              <div className="pb-2 border-b border-[#E8E5DF]">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#9A7416]">
                  Merchant Fulfillment Console
                </p>
                <p className="text-xs text-[#625F58] mt-0.5 tabular-nums">
                  {adminOrders.length} total order{adminOrders.length === 1 ? '' : 's'}
                </p>
              </div>

              {adminLoading ? (
                <p className="text-xs text-[#625F58] py-8 text-center">Loading orders...</p>
              ) : adminOrders.length === 0 ? (
                <p className="text-xs text-[#625F58] py-8 text-center">
                  No customer orders placed yet.
                </p>
              ) : (
                adminOrders.map((order) => (
                  <article key={order.id} className="border border-[#E8E5DF] p-4 space-y-2.5 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-semibold text-[#141413] tabular-nums">
                          {order.orderNumber} · {formatNaira(order.total)}
                        </p>
                        <p className="text-[#52504C]">
                          {order.customerName} · {order.customerPhone}
                        </p>
                        <p className="text-[#8E8A82]">
                          {order.shippingAddress}, {order.city}
                        </p>
                      </div>
                      <select
                        value={order.status}
                        aria-label={`Update status for ${order.orderNumber}`}
                        onChange={async (e) => {
                          const next = e.target.value as OrderStatus;
                          await updateOrderStatusAdmin(
                            order.id,
                            next,
                            next === 'confirmed' || next === 'delivered' ? 'paid' : undefined
                          );
                          const refreshed = await getAllOrdersAdmin();
                          setAdminOrders(refreshed);
                          await onRefreshOrders();
                        }}
                        className="h-8 px-2 border border-[#E8E5DF] bg-white text-xs text-[#141413] focus:outline-none focus:border-[#0A0A0A]"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer sign out */}
        {user && (
          <div className="px-6 py-4 border-t border-[#E8E5DF] bg-[#FAFAF8]">
            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center gap-2 text-xs font-medium text-[#625F58] hover:text-[#0A0A0A] cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.6} />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
