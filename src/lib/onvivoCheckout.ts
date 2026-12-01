const apiOrigin = (import.meta.env.VITE_API_URL || 'https://api.onvivo.cloud').replace(/\/+$/, '');
const checkoutApi = (import.meta.env.VITE_ONVIVO_CHECKOUT_API_URL || `${apiOrigin}/api/checkout`).replace(/\/+$/, '');
export const checkoutEnabled = import.meta.env.VITE_ONVIVO_CHECKOUT_ENABLED === 'true';
export const setupPrice = 'ARS 55.000';

type CheckoutDetails = {
  reference: string;
  email: string;
  devices: string[];
  languages: string[];
  categories: string[];
};

export async function createCheckout(details: CheckoutDetails) {
  if (!checkoutEnabled) throw new Error('El pago online todavía no está habilitado.');
  const response = await fetch(`${checkoutApi}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('No pudimos abrir Mercado Pago. Volvé a intentar.');
  const { checkoutUrl } = await response.json();
  const url = new URL(checkoutUrl);
  if (url.protocol !== 'https:' || !['www.mercadopago.com.ar', 'www.mercadopago.com'].includes(url.hostname)) {
    throw new Error('No pudimos abrir Mercado Pago. Volvé a intentar.');
  }
  return url.href;
}

export type OrderStatus = {
  status: 'pending' | 'paid' | 'failed';
  delivery?: 'processing' | 'delivered' | 'failed';
};

export async function getOrderStatus(reference: string, signal: AbortSignal): Promise<OrderStatus> {
  const response = await fetch(`${checkoutApi}/orders/${encodeURIComponent(reference)}`, { signal });
  if (!response.ok) throw new Error('No pudimos consultar el pedido.');
  return response.json();
}
