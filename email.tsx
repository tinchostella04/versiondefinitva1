/**
 * Email utilities
 * Sends notification emails using Gmail API
 */

interface GoogleAuthResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface EmailOptions {
  to: string;
  subject: string;
  vehicleInfo: string;
  clientName: string;
  plan: string;
  personalDocUrl: string;
  vehicleDocUrl: string;
  driveFolderUrl: string;
}

/**
 * Get Google OAuth access token from service account credentials
 */
async function getGoogleAccessToken(): Promise<string> {
  const credentials = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_CREDENTIALS');

  if (!credentials) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_CREDENTIALS environment variable not set');
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(credentials);
  } catch (error) {
    throw new Error('Invalid GOOGLE_SERVICE_ACCOUNT_CREDENTIALS format: ' + (error instanceof Error ? error.message : String(error)));
  }

  // Create JWT for Google OAuth
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 3600;

  const header = {
    alg: 'RS256',
    typ: 'JWT',
  };

  const claimSet = {
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/gmail.send',
    aud: 'https://oauth2.googleapis.com/token',
    exp,
    iat,
  };

  const encoder = new TextEncoder();
  const headerB64 = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const claimSetB64 = btoa(JSON.stringify(claimSet)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  const signatureInput = `${headerB64}.${claimSetB64}`;

  // Import private key
  const privateKey = serviceAccount.private_key.replace(/\\n/g, '\n');

  // Extract the base64 portion of the private key
  const privateKeyMatch = privateKey.match(/-----BEGIN PRIVATE KEY-----([\s\S]+)-----END PRIVATE KEY-----/);
  if (!privateKeyMatch) {
    throw new Error('Invalid private key format');
  }

  const privateKeyData = privateKeyMatch[1].replace(/\s/g, '');
  const binaryKey = Uint8Array.from(atob(privateKeyData), c => c.charCodeAt(0));

  const key = await crypto.subtle.importKey(
    'pkcs8',
    binaryKey,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    encoder.encode(signatureInput)
  );

  const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const jwt = `${signatureInput}.${signatureB64}`;

  // Exchange JWT for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    throw new Error(`Failed to get access token: ${error}`);
  }

  const tokenData: GoogleAuthResponse = await tokenResponse.json();
  return tokenData.access_token;
}

/**
 * Send a notification email
 */
export async function sendNotificationEmail(options: EmailOptions): Promise<void> {
  const {
    to,
    subject,
    vehicleInfo,
    clientName,
    plan,
    personalDocUrl,
    vehicleDocUrl,
    driveFolderUrl,
  } = options;

  const credentials = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_CREDENTIALS');
  if (!credentials) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_CREDENTIALS environment variable not set');
  }

  const serviceAccount = JSON.parse(credentials);
  const from = serviceAccount.client_email;

  // Create email content
  const emailContent = `
¡Gracias por elegir Tu Futuro Auto!

Hola ${clientName},

Hemos recibido tu solicitud para publicar tu vehículo:
${vehicleInfo}

Plan seleccionado: ${plan.toUpperCase()}

Detalles de tu solicitud:
- Datos personales: ${personalDocUrl}
- Información del vehículo: ${vehicleDocUrl}
- Fotos y archivos: ${driveFolderUrl}

Nos pondremos en contacto contigo en las próximas 24 horas para coordinar los siguientes pasos.

Si tenés alguna pregunta, no dudes en contactarnos:
📧 info@tufuturoauto.com.ar
📱 +54 9 341 321 5119

Saludos,
El equipo de Tu Futuro Auto
  `.trim();

  // Create RFC 2822 formatted email
  const email = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    emailContent,
  ].join('\r\n');

  // Encode email in base64url format
  const encodedEmail = btoa(email)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const accessToken = await getGoogleAccessToken();

  // Send email using Gmail API
  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodedEmail,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }
}
