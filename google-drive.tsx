/**
 * Google Drive API utilities
 * Uploads files and creates folders in Google Drive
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
    scope: 'https://www.googleapis.com/auth/drive.file',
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
 * Create a folder in Google Drive
 */
export async function createDriveFolder(folderName: string): Promise<string> {
  const accessToken = await getGoogleAccessToken();

  const response = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create Drive folder: ${error}`);
  }

  const folder = await response.json();

  // Make the folder publicly readable
  try {
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${folder.id}/permissions`,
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
    console.error('Failed to make folder public:', error);
    // Continue even if this fails
  }

  return folder.id;
}

/**
 * Upload a file to Google Drive
 */
export async function uploadToGoogleDrive(
  file: File,
  fileName: string,
  folderId?: string
): Promise<string> {
  const accessToken = await getGoogleAccessToken();

  // Convert File to ArrayBuffer
  const fileBuffer = await file.arrayBuffer();
  const fileBlob = new Uint8Array(fileBuffer);

  // Create metadata
  const metadata = {
    name: fileName,
    mimeType: file.type,
    ...(folderId && { parents: [folderId] }),
  };

  // Create multipart upload
  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const encoder = new TextEncoder();

  const metadataPart = encoder.encode(
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata)
  );

  const filePart = encoder.encode(
    delimiter +
    `Content-Type: ${file.type}\r\n\r\n`
  );

  const closePart = encoder.encode(closeDelimiter);

  // Combine all parts
  const totalLength = metadataPart.length + filePart.length + fileBlob.length + closePart.length;
  const body = new Uint8Array(totalLength);
  let offset = 0;

  body.set(metadataPart, offset);
  offset += metadataPart.length;

  body.set(filePart, offset);
  offset += filePart.length;

  body.set(fileBlob, offset);
  offset += fileBlob.length;

  body.set(closePart, offset);

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to upload file to Drive: ${error}`);
  }

  const uploadedFile = await response.json();

  // Make the file publicly readable
  try {
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${uploadedFile.id}/permissions`,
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
    console.error('Failed to make file public:', error);
    // Continue even if this fails
  }

  return `https://drive.google.com/file/d/${uploadedFile.id}/view`;
}
