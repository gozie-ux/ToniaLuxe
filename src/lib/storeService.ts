import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CartItem,
  DeliveryMethod,
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserProfile,
} from '../types/store';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string, fallbackPrefix = 'id'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  return cleaned && ID_PATTERN.test(cleaned) ? cleaned : `${fallbackPrefix}_${Date.now()}`;
}

function clampString(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function buildCartItemKey(productId: string, size: string): string {
  return sanitizeId(`${productId}_${size.toLowerCase().replace(/\s+/g, '_')}`, 'item');
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(
  uid: string,
  payload: {
    displayName: string;
    email: string;
    phone?: string;
    defaultAddress?: string;
    city?: string;
    state?: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        uid,
        displayName: clampString(payload.displayName || 'Guest', 120),
        email: clampString(payload.email, 160),
        phone: clampString(payload.phone, 30),
        defaultAddress: clampString(payload.defaultAddress, 300),
        city: clampString(payload.city, 80),
        state: clampString(payload.state, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        displayName: clampString(payload.displayName || existing.data().displayName, 120),
        phone: clampString(payload.phone, 30),
        defaultAddress: clampString(payload.defaultAddress, 300),
        city: clampString(payload.city, 80),
        state: clampString(payload.state, 80),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getWishlistIds(uid: string): Promise<string[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(collection(db, 'users', uid, 'wishlist'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addWishlistItem(uid: string, productId: string): Promise<void> {
  const safeId = sanitizeId(productId, 'prod');
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', safeId), {
      productId: safeId,
      addedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWishlistItem(uid: string, productId: string): Promise<void> {
  const safeId = sanitizeId(productId, 'prod');
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getCartItems(uid: string): Promise<CartItem[]> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(collection(db, 'users', uid, 'cart'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CartItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCartItem(uid: string, item: CartItem): Promise<void> {
  const safeKey = sanitizeId(item.itemKey, 'item');
  const path = `users/${uid}/cart/${safeKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'cart', safeKey), {
      itemKey: safeKey,
      productId: sanitizeId(item.productId, 'prod'),
      title: clampString(item.title, 120),
      size: clampString(item.size, 32),
      unitPrice: Math.max(0, Math.round(item.unitPrice)),
      quantity: Math.max(1, Math.min(20, Math.round(item.quantity))),
      image: clampString(item.image, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCartItemRemote(uid: string, itemKey: string): Promise<void> {
  const safeKey = sanitizeId(itemKey, 'item');
  const path = `users/${uid}/cart/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCartRemote(uid: string, itemKeys: string[]): Promise<void> {
  if (itemKeys.length === 0) return;
  const path = `users/${uid}/cart`;
  try {
    const batch = writeBatch(db);
    itemKeys.slice(0, 40).forEach((key) => {
      batch.delete(doc(db, 'users', uid, 'cart', sanitizeId(key, 'item')));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  promoCode?: string;
  notes?: string;
  items: OrderItemSnapshot[];
}

export async function createOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in to complete your order securely.');
  }
  const orderId = sanitizeId(`ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, 'ord');
  const orderNumber = `TLP-${String(Date.now()).slice(-6)}`;
  const path = `orders/${orderId}`;

  const boundedItems: OrderItemSnapshot[] = input.items.slice(0, 25).map((item) => ({
    productId: sanitizeId(item.productId, 'prod'),
    title: clampString(item.title, 120),
    size: clampString(item.size, 32),
    unitPrice: Math.max(0, Math.round(item.unitPrice)),
    quantity: Math.max(1, Math.min(20, Math.round(item.quantity))),
    image: clampString(item.image, 300),
  }));

  const payload = {
    orderNumber,
    userId: uid,
    customerName: clampString(input.customerName, 120),
    customerEmail: clampString(input.customerEmail, 160),
    customerPhone: clampString(input.customerPhone, 30),
    shippingAddress: clampString(input.shippingAddress, 300),
    city: clampString(input.city, 80),
    state: clampString(input.state, 80),
    deliveryMethod: input.deliveryMethod,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus,
    paymentReference: clampString(input.paymentReference, 64),
    subtotal: Math.max(0, Math.round(input.subtotal)),
    shippingFee: Math.max(0, Math.round(input.shippingFee)),
    discount: Math.max(0, Math.round(input.discount)),
    total: Math.max(0, Math.round(input.total)),
    promoCode: clampString(input.promoCode, 32),
    status: 'pending' as OrderStatus,
    items: boundedItems,
    notes: clampString(input.notes, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return { id: orderId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (error) {
    // Fallback without orderBy in case composite index is still building
    try {
      const fallbackQ = query(collection(db, 'orders'), where('userId', '==', uid), limit(50));
      const snap = await getDocs(fallbackQ);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
        .sort((a, b) => (b.orderNumber > a.orderNumber ? 1 : -1));
    } catch (innerError) {
      handleFirestoreError(innerError, OperationType.LIST, path);
    }
  }
}

export async function getAllOrdersAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const updates: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (paymentStatus) {
      updates.paymentStatus = paymentStatus;
    }
    await updateDoc(doc(db, 'orders', orderId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function subscribeNewsletter(uid: string, email: string): Promise<void> {
  const path = `newsletter/${uid}`;
  try {
    await setDoc(doc(db, 'newsletter', uid), {
      userId: uid,
      email: clampString(email, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
