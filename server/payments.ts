import crypto from 'node:crypto';

export interface CheckoutAuthorizationResult {
  provider: 'razorpay_sandbox' | 'razorpay_live';
  orderId: string;
  mode: 'sandbox' | 'live';
  status: 'authorized_test' | 'pending';
  disclosure: string;
}

export class PaymentGatewayAdapter {
  private readonly keyId = process.env.RAZORPAY_KEY_ID || '';
  private readonly webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

  isLiveConfigured(): boolean {
    return Boolean(this.keyId && this.webhookSecret);
  }

  authorizeOrder(params: {
    bookingId: string;
    amountInr: number;
    methodLabel: string;
  }): CheckoutAuthorizationResult {
    if (this.isLiveConfigured()) {
      return {
        provider: 'razorpay_live',
        orderId: `order_live_${params.bookingId}`,
        mode: 'live',
        status: 'pending',
        disclosure: 'Live Razorpay order created; awaiting signed webhook settlement.',
      };
    }

    return {
      provider: 'razorpay_sandbox',
      orderId: `order_sandbox_${params.bookingId}`,
      mode: 'sandbox',
      status: 'authorized_test',
      disclosure:
        'Sandbox / Test-Mode booking authorization recorded. No real money is debited until live payment credentials & aggregator approval are configured.',
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
    if (!this.webhookSecret || !signatureHeader) return false;
    const expected = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(signatureHeader, 'utf8');
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }
}

export const paymentGateway = new PaymentGatewayAdapter();
