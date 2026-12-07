
/**
 * Marketplace Service for EcoLoop Salvaged Components
 * Secure checkout uses the Supabase create_marketplace_order RPC.
 */
import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";
import { SAMPLE_COMPONENTS } from "../data/sampleComponents.js";

function initCatalog() {
  const existing = getItem(STORAGE_KEYS.COMPONENTS, null);

  if (!Array.isArray(existing) || existing.length === 0) {
    setItem(STORAGE_KEYS.COMPONENTS, SAMPLE_COMPONENTS);
    return SAMPLE_COMPONENTS;
  }

  return existing;
}

export function getAllComponents() {
  return initCatalog();
}

export async function fetchComponentsAsync() {
  try {
    const { data, error } = await supabase
      .from("components")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) throw error;

    if (data?.length) {
      const mapped = data.map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        price: Number(c.price),
        priceInPaise: Number(c.price_in_paise ?? Number(c.price) * 100),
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

    return [];
  } catch (err) {
    console.error("Error fetching Supabase components:", err);
    return getAllComponents();
  }
}

export function getComponentById(id) {
  return getAllComponents().find((c) => c.id === id) || null;
}

const CART_OWNER_KEY = "ecoloop_cart_owner";
const GUEST_CART_KEY = "ecoloop_cart_guest";
const userCartKey = (userId) => `ecoloop_cart_user_${userId}`;

export function getCart() {
  const cart = getItem(STORAGE_KEYS.CART, []);
  return Array.isArray(cart) ? cart : [];
}

function mergeCartItems(...carts) {
  const merged = new Map();
  for (const cart of carts) {
    for (const raw of Array.isArray(cart) ? cart : []) {
      if (!raw?.id) continue;
      const item = { ...raw };
      const available = Math.max(0, Number(item.maxAvailable ?? item.quantity) || 0);
      const previous = merged.get(item.id);
      const quantity = Math.min(
        available,
        Math.max(0, Number(previous?.quantity) || 0) + Math.max(0, Number(item.quantity) || 0)
      );
      if (quantity > 0) merged.set(item.id, { ...previous, ...item, quantity, maxAvailable: available });
    }
  }
  return [...merged.values()];
}

/** Switch the active cart between guest and user scopes. Guest items merge on login. */
export function activateCartForUser(userId = null) {
  const currentOwner = getItem(CART_OWNER_KEY, null);
  const currentCart = getCart();

  if (currentOwner) setItem(userCartKey(currentOwner), currentCart);
  else setItem(GUEST_CART_KEY, currentCart);

  if (userId) {
    const guestCart = getItem(GUEST_CART_KEY, []);
    const accountCart = getItem(userCartKey(userId), []);
    const merged = mergeCartItems(accountCart, guestCart);
    setItem(userCartKey(userId), merged);
    setItem(GUEST_CART_KEY, []);
    setItem(CART_OWNER_KEY, userId);
    saveCart(merged);
  } else {
    const guestCart = getItem(GUEST_CART_KEY, []);
    setItem(CART_OWNER_KEY, null);
    saveCart(Array.isArray(guestCart) ? guestCart : []);
  }
  return getCart();
}

export function saveCart(cart) {
  setItem(STORAGE_KEYS.CART, cart);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ecoloop-cart-updated"));
  }

  return cart;
}

export function addToCart(component, quantityToAdd = 1) {
  const cart = getCart();

  if (!component?.id || !Number.isInteger(quantityToAdd) || quantityToAdd < 1) {
    return {
      success: false,
      message: "Invalid component or quantity.",
      cart
    };
  }

  const existingIndex = cart.findIndex((item) => item.id === component.id);
  const currentQty = existingIndex > -1 ? cart[existingIndex].quantity : 0;
  const newQty = currentQty + quantityToAdd;

  const available = Number(component.quantity);
  if (!Number.isFinite(available) || available < 1 || newQty > available) {
    return {
      success: false,
      message: `Cannot add more than ${component.quantity} units.`,
      cart
    };
  }

  if (existingIndex > -1) {
    cart[existingIndex].quantity = newQty;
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

  if (!Number.isFinite(Number(newQuantity))) return cart;

  const index = cart.findIndex((item) => item.id === componentId);

  if (index === -1) return cart;

  if (newQuantity <= 0) {
    cart = cart.filter((item) => item.id !== componentId);
  } else {
    cart[index].quantity = Math.min(
      Math.floor(newQuantity),
      Number(cart[index].maxAvailable) || 1
    );
  }

  saveCart(cart);
  return cart;
}

export function removeFromCart(componentId) {
  const updated = getCart().filter((item) => item.id !== componentId);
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
    const quantity = Number(item.quantity) || 0;
    const pricePaise = Number(
      item.priceInPaise ?? Number(item.price) * 100
    );

    count += quantity;
    totalPaise += pricePaise * quantity;
  });

  return {
    count,
    totalPaise,
    totalRupees: totalPaise / 100
  };
}

/**
 * Secure checkout.
 * All prices, stock validation, order creation and stock deductions
 * are performed by the Supabase database function.
 */
export async function checkoutDemoOrder(shippingDetails) {
  const cart = getCart();

  if (!cart.length) {
    throw new Error("Cannot checkout with an empty cart.");
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in before placing an order.");
  }

  if (
    !shippingDetails?.fullName?.trim() ||
    !shippingDetails?.phone?.trim() ||
    !shippingDetails?.address?.trim() ||
    !shippingDetails?.city?.trim() ||
    !shippingDetails?.pincode?.trim()
  ) {
    throw new Error("Please enter all required shipping details.");
  }

  const items = cart.map((item) => ({
    component_id: String(item.id),
    quantity: Number(item.quantity)
  }));

  for (const item of items) {
    if (
      !item.component_id ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new Error("Your cart contains an invalid item.");
    }
  }

  const shippingAddress = {
    fullName: shippingDetails.fullName.trim(),
    email: shippingDetails.email?.trim() || user.email || "",
    phone: shippingDetails.phone.trim(),
    address: shippingDetails.address.trim(),
    city: shippingDetails.city.trim(),
    pincode: shippingDetails.pincode.trim()
  };

  const { data, error } = await supabase.rpc(
    "create_marketplace_order",
    {
      p_items: items,
      p_shipping_address: shippingAddress
    }
  );

  if (error) {
    console.error("Secure checkout failed:", error);
    throw new Error(error.message || "Unable to place order.");
  }

  if (!data?.success || !data?.order_id) {
    throw new Error("The server did not confirm the order.");
  }

  const order = {
    id: data.order_id,
    createdAt: new Date().toISOString(),
    items: [...cart],
    itemCount: Number(data.items_count),
    totalRupees: Number(data.total_amount),
    totalPaise: Math.round(Number(data.total_amount) * 100),

    customer: {
      fullName: shippingAddress.fullName,
      email: shippingAddress.email,
      phone: shippingAddress.phone,
      shippingAddress: shippingAddress.address,
      city: shippingAddress.city,
      pincode: shippingAddress.pincode
    },

    paymentMethod: "Demo UPI / Razorpay Test Mode",
    paymentStatus: "Pending",
    status: "Processing",
    trackingReference: data.tracking_number
  };

  const existingOrders = getItem(STORAGE_KEYS.ORDERS, []);
  setItem(STORAGE_KEYS.ORDERS, [order, ...existingOrders]);

  clearCart();

  // Refresh the local catalog from Supabase after stock deduction.
  await fetchComponentsAsync();

  return {
    success: true,
    orderId: data.order_id,
    order
  };
}

export function getAllOrders() {
  return getItem(STORAGE_KEYS.ORDERS, []);
}

export function getOrderById(id) {
  return getAllOrders().find((order) => order.id === id) || null;
}

/**
 * Add a new component listing.
 * Server-side RLS must authorize the seller.
 */
export async function addNewComponent(componentData) {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in before creating a listing.");
  }

  const price = Number(componentData.price);
  const quantity = Number(componentData.quantity);

  if (
    !componentData.name?.trim() ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new Error("Invalid component details.");
  }

  const randomId = `COMP-${crypto.randomUUID()}`;

  const newComp = {
    id: randomId,
    name: componentData.name.trim(),
    category: componentData.category || "Other Electronics",
    description: componentData.description || "Salvaged reusable part.",
    price,
    priceInPaise: price * 100,
    condition: componentData.condition || "Tested - Working",
    quantity,
    image: componentData.image || "/images/pcb.svg",
    sellerName: componentData.sellerName || "Verified Recycler Partner",
    testStatus: componentData.testStatus || "Bench tested for continuity and visual integrity",
    safetyNotes: componentData.safetyNotes || "Handle with standard electronics care."
  };

  const { error } = await supabase.from("components").insert({
    id: newComp.id,
    seller_id: user.id,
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

  if (error) {
    console.error("Component listing failed:", error);
    throw new Error(error.message || "Unable to create listing.");
  }

  const catalog = getAllComponents();
  setItem(STORAGE_KEYS.COMPONENTS, [newComp, ...catalog]);

  return newComp;
}
export async function fetchMyOrdersAsync() {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in to view your orders.");
  }

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      tracking_number,
      total_amount,
      shipping_address,
      payment_method,
      payment_status,
      status,
      created_at,
      order_items (
        id,
        component_id,
        name,
        price,
        quantity
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((order) => {
    const address = order.shipping_address || {};

    return {
      id: order.id,
      trackingReference: order.tracking_number,
      createdAt: order.created_at,
      totalRupees: Number(order.total_amount),
      paymentMethod: order.payment_method || "Demo",
      paymentStatus: order.payment_status,
      status: order.status,
      itemCount: (order.order_items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      ),
      items: (order.order_items || []).map((item) => ({
        id: item.component_id || item.id,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
        image: "/images/pcb.svg"
      })),
      customer: {
        fullName: address.fullName || "",
        email: address.email || "",
        phone: address.phone || "",
        shippingAddress: address.address || "",
        city: address.city || "",
        pincode: address.pincode || ""
      }
    };
  });
}