import crypto from 'node:crypto';

export type PaymentOrderStatus =
  | 'created'
  | 'pending'
  | 'pending_verification'
  | 'authorized'
  | 'authorized_test'
  | 'captured'
  | 'settled'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';

export interface CheckoutAuthorizationResult {
  provider: 'razorpay_sandbox' | 'razorpay_live' | 'manual_upi';
  orderId: string;
  providerOrderId: string;
  mode: 'sandbox' | 'live';
  status: PaymentOrderStatus;
  disclosure: string;
  razorpayKeyId?: string;
}

export class PaymentGatewayAdapter {
  private get keyId(): string {
    return (process.env.RAZORPAY_KEY_ID || '').trim();
  }

  private get keySecret(): string {
    return (process.env.RAZORPAY_KEY_SECRET || '').trim();
  }

  private get webhookSecret(): string {
    return (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  }

  isLiveConfigured(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  isWebhookConfigured(): boolean {
    return Boolean(this.webhookSecret);
  }

  async createGatewayOrder(params: {
    internalOrderId: string;
    bookingId?: string;
    amountInr: number;
    methodLabel: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<CheckoutAuthorizationResult> {
    const isManualUpi = params.methodLabel.toLowerCase().includes('upi');

    // Manual UPI QR submissions remain pending independent admin verification.
    if (isManualUpi && !this.isLiveConfigured()) {
      return {
        provider: 'manual_upi',
        orderId: params.internalOrderId,
        providerOrderId: '',
        mode: 'sandbox',
        status: 'pending_verification',
        disclosure:
          'Manual UPI reference logged as pending verification. Settlement updates only after independent admin confirmation.',
      };
    }

    if (this.isLiveConfigured()) {
      const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.max(100, Math.round(params.amountInr * 100)),
          currency: 'INR',
          receipt: params.receipt.slice(0, 40),
          notes: params.notes || {},
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: { description?: string };
      };
      if (!response.ok || !payload.id) {
        throw new Error(
          payload.error?.description || `Razorpay order creation failed (${response.status}).`
        );
      }

      return {
        provider: 'razorpay_live',
        orderId: params.internalOrderId,
        providerOrderId: payload.id,
        mode: 'live',
        status: 'created',
        disclosure: 'Live Razorpay order created; awaiting signature verification & webhook capture.',
        razorpayKeyId: this.keyId,
      };
    }

    return {
      provider: isManualUpi ? 'manual_upi' : 'razorpay_sandbox',
      orderId: params.internalOrderId,
      providerOrderId: `order_sandbox_${params.internalOrderId}`,
      mode: 'sandbox',
      status: isManualUpi ? 'pending_verification' : 'authorized_test',
      disclosure: isManualUpi
        ? 'Manual UPI reference submitted for independent admin verification.'
        : 'Sandbox / Test-Mode booking authorization recorded. No real money is debited until live Razorpay credentials are configured.',
    };
  }

  /**
   * Backwards-compatible wrapper used in booking creation.
   */
  authorizeOrder(params: {
    bookingId: string;
    amountInr: number;
    methodLabel: string;
  }): CheckoutAuthorizationResult {
    const isManualUpi = params.methodLabel.toLowerCase().includes('upi');
    if (isManualUpi) {
      return {
        provider: 'manual_upi',
        orderId: `ord_${params.bookingId}`,
        providerOrderId: '',
        mode: this.isLiveConfigured() ? 'live' : 'sandbox',
        status: 'pending_verification',
        disclosure:
          'Manual UPI payment logged as pending verification until confirmed by an administrator.',
      };
    }

    if (this.isLiveConfigured()) {
      return {
        provider: 'razorpay_live',
        orderId: `ord_${params.bookingId}`,
        providerOrderId: `order_live_${params.bookingId}`,
        mode: 'live',
        status: 'pending',
        disclosure: 'Live Razorpay order pending checkout verification and webhook settlement.',
        razorpayKeyId: this.keyId,
      };
    }

    return {
      provider: 'razorpay_sandbox',
      orderId: `ord_${params.bookingId}`,
      providerOrderId: `order_sandbox_${params.bookingId}`,
      mode: 'sandbox',
      status: 'authorized_test',
      disclosure:
        'Sandbox / Test-Mode booking authorization recorded. No real money is debited until live payment credentials & aggregator approval are configured.',
    };
  }

  verifyCheckoutSignature(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): boolean {
    if (!this.keySecret || !params.razorpaySignature) return false;
    const expected = crypto
      .createHmac('sha256', this.keySecret)
      .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(params.razorpaySignature.trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
    if (!this.webhookSecret || !signatureHeader) return false;
    const expected = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(signatureHeader.trim(), 'utf8');
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  async initiateRefund(params: {
    providerPaymentId?: string;
    amountInr: number;
    reason: string;
  }): Promise<{ providerRefundId: string; mode: 'live' | 'manual_or_sandbox' }> {
    if (this.isLiveConfigured() && params.providerPaymentId?.startsWith('pay_')) {
      const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
      const resp = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(params.providerPaymentId)}/refund`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.max(100, Math.round(params.amountInr * 100)),
            notes: { reason: params.reason },
          }),
        }
      );
      const data = (await resp.json().catch(() => ({}))) as {
        id?: string;
        error?: { description?: string };
      };
      if (!resp.ok || !data.id) {
        throw new Error(data.error?.description || `Razorpay refund failed (${resp.status}).`);
      }
      return { providerRefundId: data.id, mode: 'live' };
    }

    return {
      providerRefundId: `rfnd_rec_${Date.now()}`,
      mode: 'manual_or_sandbox',
    };
  }
}

export const paymentGateway = new PaymentGatewayAdapter();
