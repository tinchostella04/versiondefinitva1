/**
 * Google Docs API utilities
 * Creates and updates Google Docs using the Google Docs API
 */

interface GoogleAuthResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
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
    scope: 'https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file',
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

  const key = await crypto.subtle.importKey(
    'pkcs8',
    encoder.encode(privateKey.match(/-----BEGIN PRIVATE KEY-----([\s\S]+)-----END PRIVATE KEY-----/)?.[1]?.replace(/\s/g, '') || ''),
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
 * Create a new Google Doc with the given title and content
 */
export async function createGoogleDoc(title: string, content: string): Promise<string> {
  const accessToken = await getGoogleAccessToken();

  // Create a new document
  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title,
    }),
  });

  if (!createResponse.ok) {
    const error = await createResponse.text();
    throw new Error(`Failed to create Google Doc: ${error}`);
  }

  const doc = await createResponse.json();
  const documentId = doc.documentId;

  // Insert content into the document
  const updateResponse = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: {
                index: 1,
              },
              text: content,
            },
          },
        ],
      }),
    }
  );

  if (!updateResponse.ok) {
    const error = await updateResponse.text();
    throw new Error(`Failed to update Google Doc: ${error}`);
  }

  // Make the document publicly readable
  try {
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${documentId}/permissions`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'reader',
          type: 'anyone',
        }),
      }
    );
  } catch (error) {
    console.error('Failed to make document public:', error);
    // Continue even if this fails
  }

  return `https://docs.google.com/document/d/${documentId}/edit`;
}

/**
 * Update an existing Google Doc with new content
 */
export async function updateGoogleDoc(documentId: string, content: string): Promise<void> {
  const accessToken = await getGoogleAccessToken();

  // Get the current document to find the end index
  const getResponse = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    }
  );

  if (!getResponse.ok) {
    const error = await getResponse.text();
    throw new Error(`Failed to get Google Doc: ${error}`);
  }

  const doc = await getResponse.json();
  const endIndex = doc.body.content[doc.body.content.length - 1].endIndex - 1;

  // Delete existing content and insert new content
  const updateResponse = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            deleteContentRange: {
              range: {
                startIndex: 1,
                endIndex,
              },
            },
          },
          {
            insertText: {
              location: {
                index: 1,
              },
              text: content,
            },
          },
        ],
      }),
    }
  );

  if (!updateResponse.ok) {
    const error = await updateResponse.text();
    throw new Error(`Failed to update Google Doc: ${error}`);
  }
}
