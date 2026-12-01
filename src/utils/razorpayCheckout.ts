export interface RazorpayModalPayload {
  keyId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  name?: string;
  description: string;
  prefillEmail?: string;
  prefillPhone?: string;
}

export interface RazorpaySuccessResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

let scriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Opens Razorpay Checkout in live mode and resolves with the signed payment tokens.
 */
export async function openRazorpayModal(
  payload: RazorpayModalPayload
): Promise<RazorpaySuccessResult> {
  const loaded = await loadRazorpayCheckoutScript();
  if (!loaded || !window.Razorpay) {
    throw new Error('Unable to load Razorpay Checkout SDK. Check network connection.');
  }

  return new Promise<RazorpaySuccessResult>((resolve, reject) => {
    const instance = new window.Razorpay!({
      key: payload.keyId,
      amount: payload.amountPaise,
      currency: payload.currency || 'INR',
      name: payload.name || 'SathiSarthi',
      description: payload.description,
      order_id: payload.orderId,
      prefill: {
        email: payload.prefillEmail || undefined,
        contact: payload.prefillPhone || undefined,
      },
      theme: {
        color: '#E0643E',
      },
      modal: {
        ondismiss: () => reject(new Error('Payment window closed before completion.')),
      },
      handler: (response: RazorpaySuccessResult) => {
        resolve(response);
      },
    });
    instance.open();
  });
}
