/**
 * Marketplace Service for EcoLoop Salvaged Components
 * Syncs inventory, cart operations, and orders with Supabase
 */
import { supabase } from "../lib/supabaseClient.js";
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

/**
 * Fetch latest components catalog directly from Supabase
 */
export async function fetchComponentsAsync() {
  try {
    const { data, error } = await supabase
      .from("components")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      const mapped = data.map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        price: Number(c.price),
        priceInPaise: c.price_in_paise,
        originalPrice: c.original_price ? Number(c.original_price) : null,
        condition: c.condition,
        quantity: c.quantity,
        tested: c.tested,
        warranty: c.warranty,
        sellerName: c.seller_name,
        sellerType: c.seller_type,
        image: c.image,
        specs: c.specs || {},
        salvagedFrom: c.salvaged_from,
        testingNotes: c.testing_notes
      }));
      setItem(STORAGE_KEYS.COMPONENTS, mapped);
      return mapped;
    }
  } catch (err) {
    console.warn("Error fetching Supabase components:", err);
  }
  return getAllComponents();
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ecoloop-cart-updated"));
  }
  return cart;
}

/**
 * Add an item to cart with stock validation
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
 * Checkout order: saves locally and writes to Supabase orders & order_items
 */
export function checkoutDemoOrder(shippingDetails) {
  const cart = getCart();
  if (cart.length === 0) {
    throw new Error("Cannot checkout with an empty cart.");
  }

  const catalog = getAllComponents();
  const summary = getCartSummary();

  cart.forEach((cartItem) => {
    const catalogItem = catalog.find((c) => c.id === cartItem.id);
    if (catalogItem) {
      catalogItem.quantity = Math.max(0, catalogItem.quantity - cartItem.quantity);
    }
  });
  setItem(STORAGE_KEYS.COMPONENTS, catalog);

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
      fullName: shippingDetails.fullName || "Guest Customer",
      email: shippingDetails.email || "customer@example.com",
      phone: shippingDetails.phone || "9876543210",
      shippingAddress: shippingDetails.address || "123 Green Way",
      city: shippingDetails.city || "Bengaluru",
      pincode: shippingDetails.pincode || "560001"
    },
    paymentMethod: shippingDetails.paymentMethod || "UPI / Razorpay Test Mode",
    paymentStatus: "Paid",
    status: "Processing",
    trackingNumber: `TRACK-IN-${Math.floor(100000 + Math.random() * 900000)}`
  };

  const existingOrders = getItem(STORAGE_KEYS.ORDERS, []);
  setItem(STORAGE_KEYS.ORDERS, [newOrder, ...existingOrders]);
  clearCart();

  // Async Supabase Sync (non-blocking)
  (async () => {
    try {
      const { data } = await supabase.auth.getUser();
      await supabase.from("orders").insert({
        id: newOrder.id,
        user_id: data?.user?.id || null,
        tracking_number: newOrder.trackingNumber,
        total_amount: newOrder.totalRupees,
        shipping_address: newOrder.customer,
        payment_method: newOrder.paymentMethod,
        payment_status: newOrder.paymentStatus,
        status: newOrder.status
      });

      const itemsToInsert = newOrder.items.map((it) => ({
        order_id: newOrder.id,
        component_id: it.id,
        name: it.name,
        price: it.price,
        quantity: it.quantity
      }));
      await supabase.from("order_items").insert(itemsToInsert);

      for (const item of cart) {
        const match = catalog.find((c) => c.id === item.id);
        if (match) {
          await supabase.from("components").update({ quantity: match.quantity }).eq("id", item.id);
        }
      }
    } catch (err) {
      // Non-blocking catch
    }
  })();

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
 * Add a new salvaged component listing (used by Recyclers)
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
    image: componentData.image || "/images/pcb.svg",
    sellerName: componentData.sellerName || "Verified Recycler Partner",
    testStatus: componentData.testStatus || "Bench tested for continuity and visual integrity",
    safetyNotes: componentData.safetyNotes || "Handle with standard electronics care."
  };

  const updated = [newComp, ...catalog];
  setItem(STORAGE_KEYS.COMPONENTS, updated);

  (async () => {
    try {
      const { data } = await supabase.auth.getUser();
      await supabase.from("components").insert({
        id: newComp.id,
        seller_id: data?.user?.id || null,
        name: newComp.name,
        category: newComp.category,
        price: newComp.price,
        price_in_paise: newComp.priceInPaise,
        condition: newComp.condition,
        quantity: newComp.quantity,
        seller_name: newComp.sellerName,
        image: newComp.image,
        testing_notes: newComp.testStatus
      });
    } catch (err) {
      // Non-blocking catch
    }
  })();

  return newComp;
}
