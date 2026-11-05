/**
 * Marketplace Service for EcoLoop Salvaged Components
 * Handles catalog browsing, cart operations, stock reservation, and simulated checkout
 */
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";
import { SAMPLE_COMPONENTS } from "../data/sampleComponents.js";

/**
 * Initialize components catalog in localStorage
 */
function initCatalog() {
  const existing = getItem(STORAGE_KEYS.COMPONENTS, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    setItem(STORAGE_KEYS.COMPONENTS, SAMPLE_COMPONENTS);
    return SAMPLE_COMPONENTS;
  }
  return existing;
}

export function getAllComponents() {
  return initCatalog();
}

export function getComponentById(id) {
  const components = getAllComponents();
  return components.find((c) => c.id === id) || null;
}

export function getCart() {
  return getItem(STORAGE_KEYS.CART, []);
}

export function saveCart(cart) {
  setItem(STORAGE_KEYS.CART, cart);
  return cart;
}

/**
 * Add an item to cart with stock validation
 * @param {object} component 
 * @param {number} quantityToAdd 
 * @returns {{ success: boolean, message: string, cart: Array }}
 */
export function addToCart(component, quantityToAdd = 1) {
  const cart = getCart();
  const existingIndex = cart.findIndex((item) => item.id === component.id);
  const currentQtyInCart = existingIndex > -1 ? cart[existingIndex].quantity : 0;
  const newTotalQty = currentQtyInCart + quantityToAdd;

  if (newTotalQty > component.quantity) {
    return {
      success: false,
      message: `Cannot add more than ${component.quantity} units (Current in cart: ${currentQtyInCart}).`,
      cart
    };
  }

  if (existingIndex > -1) {
    cart[existingIndex].quantity = newTotalQty;
  } else {
    cart.push({
      id: component.id,
      name: component.name,
      category: component.category,
      price: component.price,
      priceInPaise: component.priceInPaise,
      image: component.image,
      sellerName: component.sellerName,
      maxAvailable: component.quantity,
      condition: component.condition,
      quantity: quantityToAdd
    });
  }

  saveCart(cart);
  return {
    success: true,
    message: `Added ${component.name} to cart.`,
    cart
  };
}

/**
 * Update quantity in cart with limit verification
 * @param {string} componentId 
 * @param {number} newQuantity 
 * @returns {Array} Updated cart
 */
export function updateCartQuantity(componentId, newQuantity) {
  let cart = getCart();
  const itemIndex = cart.findIndex((i) => i.id === componentId);

  if (itemIndex === -1) return cart;

  if (newQuantity <= 0) {
    cart = cart.filter((i) => i.id !== componentId);
  } else {
    const item = cart[itemIndex];
    const limitedQty = Math.min(newQuantity, item.maxAvailable);
    cart[itemIndex].quantity = limitedQty;
  }

  saveCart(cart);
  return cart;
}

export function removeFromCart(componentId) {
  const cart = getCart();
  const updated = cart.filter((i) => i.id !== componentId);
  saveCart(updated);
  return updated;
}

export function clearCart() {
  saveCart([]);
  return [];
}

/**
 * Calculate totals in Rupees and Paise
 * @returns {{ count: number, totalRupees: number, totalPaise: number }}
 */
export function getCartSummary() {
  const cart = getCart();
  let count = 0;
  let totalPaise = 0;

  cart.forEach((item) => {
    count += item.quantity;
    const itemPaise = item.priceInPaise || item.price * 100;
    totalPaise += itemPaise * item.quantity;
  });

  return {
    count,
    totalPaise,
    totalRupees: totalPaise / 100
  };
}

/**
 * Simulated checkout: records an order and decrements component inventory
 * @param {object} shippingDetails 
 * @returns {{ success: boolean, orderId: string, order: object }}
 */
export function checkoutDemoOrder(shippingDetails) {
  const cart = getCart();
  if (cart.length === 0) {
    throw new Error("Cannot checkout with an empty cart.");
  }

  const catalog = getAllComponents();
  const summary = getCartSummary();

  // Deduct quantities from catalog stock
  cart.forEach((cartItem) => {
    const catalogItem = catalog.find((c) => c.id === cartItem.id);
    if (catalogItem) {
      catalogItem.quantity = Math.max(0, catalogItem.quantity - cartItem.quantity);
    }
  });
  setItem(STORAGE_KEYS.COMPONENTS, catalog);

  // Generate Demo Order
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = `ECL-ORD-2026-${randomSuffix}`;

  const newOrder = {
    id: orderId,
    createdAt: new Date().toISOString(),
    items: [...cart],
    itemCount: summary.count,
    totalRupees: summary.totalRupees,
    totalPaise: summary.totalPaise,
    customer: {
      fullName: shippingDetails.fullName || "Demo Guest",
      email: shippingDetails.email || "demo@example.com",
      phone: shippingDetails.phone || "9876543210",
      shippingAddress: shippingDetails.address || "123 Circular Way",
      city: shippingDetails.city || "Bengaluru",
      pincode: shippingDetails.pincode || "560001"
    },
    paymentMethod: "Simulated Cash on Delivery (Demo)",
    status: "Processing (Demo Order)",
    trackingReference: `TRK-ECL-${randomSuffix}`
  };

  const existingOrders = getItem(STORAGE_KEYS.ORDERS, []);
  setItem(STORAGE_KEYS.ORDERS, [newOrder, ...existingOrders]);

  // Clear cart after checkout
  clearCart();

  return {
    success: true,
    orderId,
    order: newOrder
  };
}

export function getAllOrders() {
  return getItem(STORAGE_KEYS.ORDERS, []);
}

export function getOrderById(id) {
  const orders = getAllOrders();
  return orders.find((o) => o.id === id) || null;
}

/**
 * Add a new component (e.g. from Recycler Dashboard)
 * @param {object} componentData 
 * @returns {object}
 */
export function addNewComponent(componentData) {
  const catalog = getAllComponents();
  const randomId = `COMP-${Math.floor(200 + Math.random() * 800)}`;
  const price = Number(componentData.price) || 500;

  const newComp = {
    id: randomId,
    name: componentData.name,
    category: componentData.category || "Other Electronics",
    description: componentData.description || "Salvaged reusable part.",
    price: price,
    priceInPaise: price * 100,
    condition: componentData.condition || "Tested - Working",
    quantity: Number(componentData.quantity) || 1,
    image: componentData.image || "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
    sellerName: componentData.sellerName || "Verified Recycler Partner",
    testStatus: componentData.testStatus || "Bench tested for continuity and visual integrity",
    safetyNotes: componentData.safetyNotes || "Handle with standard electronics care."
  };

  const updated = [newComp, ...catalog];
  setItem(STORAGE_KEYS.COMPONENTS, updated);
  return newComp;
}

