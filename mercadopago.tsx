/**
 * Mercado Pago integration for payment processing
 * This file handles payment link generation and payment verification
 */

interface PaymentPreference {
  title: string;
  description: string;
  price: number;
  email: string;
  submissionId: string;
}

/**
 * Create a payment preference in Mercado Pago
 */
export async function createPaymentLink(preference: PaymentPreference): Promise<string> {
  const accessToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN');

  if (!accessToken) {
    throw new Error('MERCADOPAGO_ACCESS_TOKEN not configured');
  }

  const preferenceData = {
    items: [
      {
        title: preference.title,
        description: preference.description,
        quantity: 1,
        currency_id: 'ARS',
        unit_price: preference.price,
      },
    ],
    payer: {
      email: preference.email,
    },
    external_reference: preference.submissionId,
    back_urls: {
      success: `${Deno.env.get('APP_URL') || 'https://tufuturoauto.com'}/pago-exitoso`,
      failure: `${Deno.env.get('APP_URL') || 'https://tufuturoauto.com'}/pago-fallido`,
      pending: `${Deno.env.get('APP_URL') || 'https://tufuturoauto.com'}/pago-pendiente`,
    },
    auto_return: 'approved',
    notification_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/make-server-5cf66d9e/webhook/mercadopago`,
  };

  try {
    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferenceData),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('MercadoPago API error:', error);
      throw new Error(`Failed to create payment preference: ${error}`);
    }

    const data = await response.json();
    console.log('MercadoPago preference created:', data.id);

    return data.init_point; // This is the payment URL
  } catch (error) {
    console.error('Error creating MercadoPago payment link:', error);
    throw error;
  }
}

/**
 * Get payment information from Mercado Pago
 */
export async function getPaymentInfo(paymentId: string): Promise<any> {
  const accessToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN');

  if (!accessToken) {
    throw new Error('MERCADOPAGO_ACCESS_TOKEN not configured');
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get payment info: ${error}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting payment info:', error);
    throw error;
  }
}

/**
 * Get plan price in ARS
 */
export function getPlanPrice(plan: string): number {
  switch (plan) {
    case 'basico':
      return 50000;
    case 'pro':
      return 90000;
    case 'elite':
      return 150000;
    default:
      return 90000;
  }
}

/**
 * Get plan name
 */
export function getPlanName(plan: string): string {
  switch (plan) {
    case 'basico':
      return 'Plan Básico';
    case 'pro':
      return 'Plan Pro';
    case 'elite':
      return 'Plan Elite';
    default:
      return 'Plan Pro';
  }
}
