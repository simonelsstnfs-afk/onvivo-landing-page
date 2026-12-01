<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b7e63605-290e-4509-b188-1751c3dc7e2f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Checkout de OnVivo

La landing abre `src/components/landing/SetupWizard.tsx` desde sus llamadas a la acción. Para la reestructura visual, reutilizá ese componente y conservá el último paso y la ruta de retorno `/pago?pedido=<referencia>`. El cliente de pago está en `src/lib/onvivoCheckout.ts`. El backend fija el importe de ARS 55.000 y confirma el pago antes de encolar la entrega.

El botón se habilita con `VITE_ONVIVO_CHECKOUT_ENABLED=true`. Para probar en una vista previa, configurá `VITE_ONVIVO_CHECKOUT_API_URL` con la URL base de una API de prueba que exponga `POST /orders` y `GET /orders/:reference`. El receptor aislado `/api/checkout-test/webhook` recibe notificaciones y no sirve esos endpoints. El backend debe permitir el origen exacto de la vista previa y usar sus URLs de retorno. Las variables `VITE_` son públicas. Guardá el token de Mercado Pago y la firma del webhook solo en el backend.

Antes de habilitar la landing pública, desplegá la API, configurá el webhook de producción y activá el proceso de entrega. Verificá en una vista previa que el recorrido conserve las selecciones del wizard, muestre el estado al volver del checkout y genere una sola entrega por orden acreditada.
