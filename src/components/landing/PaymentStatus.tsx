import { useEffect, useState } from 'react';
import { getOrderStatus, type OrderStatus } from '../../lib/onvivoCheckout';

export function PaymentStatus() {
  const reference = new URLSearchParams(window.location.search).get('pedido');
  const [result, setResult] = useState<OrderStatus | null>(null);
  const [unavailable, setUnavailable] = useState(!reference);

  useEffect(() => {
    if (!reference) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const order = await getOrderStatus(reference!, AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]));
        if (controller.signal.aborted) return;
        setResult(order);
        setUnavailable(false);
        if (order.status === 'failed' || order.delivery === 'delivered' ||
            order.delivery === 'failed' || (order.status === 'paid' && !order.delivery)) return;
      } catch {
        if (controller.signal.aborted) return;
        setUnavailable(true);
      }
      timer = setTimeout(refresh, 5000);
    }
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [reference]);

  let title = 'Estamos consultando tu pago';
  let detail = 'Esta página se actualizará cuando Mercado Pago confirme el estado.';
  if (result?.status === 'failed') {
    title = 'El pago no se completó';
    detail = 'Podés volver a OnVivo e iniciar un pedido nuevo.';
  } else if (result?.status === 'paid') {
    title = 'Pago confirmado';
    if (result.delivery === 'delivered') detail = 'La guía y tu acceso se enviaron por email.';
    else if (result.delivery === 'failed') detail = 'La entrega necesita revisión. Conservá el número de pedido.';
    else if (result.delivery === 'processing') detail = 'Estamos preparando tu configuración. Te avisaremos por email.';
    else detail = 'La acreditación de prueba se registró correctamente.';
  } else if (result?.status === 'pending') {
    title = 'Pago pendiente';
    detail = 'Esperá la confirmación de Mercado Pago antes de iniciar otro pedido.';
  } else if (unavailable) {
    title = 'No pudimos consultar el pedido';
    detail = reference ? 'Vamos a volver a intentarlo en unos segundos.' : 'Abrí el enlace de retorno de tu pedido.';
  }

  return (
    <main className="min-h-screen bg-[#050508] px-5 text-white grid place-items-center">
      <section className="max-w-lg w-full rounded-2xl border border-white/10 bg-white/5 p-8">
        <div aria-live="polite">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-3 text-white/75">{detail}</p>
        </div>
        {reference && <p className="mt-4 break-all text-sm text-white/60">Pedido {reference}</p>}
        <a href="/" className="mt-6 inline-block font-semibold text-[#00F0FF]">Volver a OnVivo</a>
      </section>
    </main>
  );
}
