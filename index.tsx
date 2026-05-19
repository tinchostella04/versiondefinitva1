import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { createPaymentLink, getPaymentInfo, getPlanPrice, getPlanName } from './mercadopago.tsx';

const app = new Hono();

// Initialize Supabase client with proper error handling
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('CRITICAL ERROR: Missing required environment variables');
  console.error('SUPABASE_URL:', SUPABASE_URL ? 'SET' : 'NOT SET');
  console.error('SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT SET');
  throw new Error('Cannot initialize server without SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const KV_TABLE = 'kv_store_5cf66d9e';

// Middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['POST', 'GET', 'PUT', 'DELETE', 'OPTIONS'],
}));

app.use('*', logger(console.log));

// Health check
app.get('/make-server-5cf66d9e/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Submit publication form
app.post('/make-server-5cf66d9e/submit-publication', async (c) => {
  try {
    const body = await c.req.parseBody();

    // Extract form data
    const formData = {
      // Datos personales
      nombre: body.nombre as string,
      email: body.email as string,
      telefono: body.telefono as string,
      provincia: body.provincia as string,
      ciudad: body.ciudad as string,

      // Datos del vehículo
      marca: body.marca as string,
      modelo: body.modelo as string,
      año: body.año as string,
      kilometraje: body.kilometraje as string,
      transmision: body.transmision as string,
      combustible: body.combustible as string,
      precio: body.precio as string,
      descripcion: body.descripcion as string,
      color: body.color as string,
      puertas: body.puertas as string,

      // Plan y pago
      plan: body.plan as string,
      needsPhotoSession: body.needsPhotoSession === 'true',
      paymentMethod: body.paymentMethod as string,
    };

    // Extract files
    const photoFiles: File[] = [];
    const videoFile = body.video as File | undefined;

    // Collect all photo files
    for (let i = 0; i < 50; i++) {
      const photo = body[`photo_${i}`] as File | undefined;
      if (photo && photo instanceof File) {
        photoFiles.push(photo);
      }
    }

    console.log('Received submission:', {
      formData,
      photoCount: photoFiles.length,
      hasVideo: !!videoFile,
    });

    // Generate unique submission ID
    const timestamp = Date.now();
    const submissionId = `submission_${timestamp}`;

    // Create bucket for photos if it doesn't exist
    const bucketName = 'make-5cf66d9e-photos';
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    if (!bucketExists) {
      console.log('Creating bucket:', bucketName);
      await supabase.storage.createBucket(bucketName, { public: false });
    }

    // Upload photos to Supabase Storage
    const photoMetadata = [];
    for (let i = 0; i < photoFiles.length; i++) {
      const file = photoFiles[i];
      const fileName = `${submissionId}/photo_${i}_${file.name}`;

      // Convert File to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(fileName, uint8Array, {
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) {
        console.error('Error uploading photo:', uploadError);
      } else {
        console.log('Photo uploaded:', fileName);

        // Create signed URL (valid for 1 year)
        const { data: signedUrlData } = await supabase.storage
          .from(bucketName)
          .createSignedUrl(fileName, 31536000); // 1 year in seconds

        photoMetadata.push({
          name: file.name,
          size: file.size,
          type: file.type,
          index: i,
          path: fileName,
          url: signedUrlData?.signedUrl || '',
        });
      }
    }

    // Upload video to Supabase Storage if exists
    let videoMetadata = null;
    if (videoFile) {
      const videoFileName = `${submissionId}/video_${videoFile.name}`;
      const videoArrayBuffer = await videoFile.arrayBuffer();
      const videoUint8Array = new Uint8Array(videoArrayBuffer);

      const { data: videoUploadData, error: videoUploadError } = await supabase.storage
        .from(bucketName)
        .upload(videoFileName, videoUint8Array, {
          contentType: videoFile.type,
          upsert: true,
        });

      if (videoUploadError) {
        console.error('Error uploading video:', videoUploadError);
      } else {
        console.log('Video uploaded:', videoFileName);

        // Create signed URL (valid for 1 year)
        const { data: signedUrlData } = await supabase.storage
          .from(bucketName)
          .createSignedUrl(videoFileName, 31536000);

        videoMetadata = {
          name: videoFile.name,
          size: videoFile.size,
          type: videoFile.type,
          path: videoFileName,
          url: signedUrlData?.signedUrl || '',
        };
      }
    }

    // Create submission record
    const submissionRecord = {
      id: submissionId,
      timestamp: new Date().toISOString(),
      formData,
      photos: photoMetadata,
      video: videoMetadata,
      status: 'pending',
    };

    // Store in KV as JSONB (Supabase handles the JSON conversion automatically)
    try {
      console.log('Attempting to store submission in Supabase...', submissionId);

      const { data: insertData, error: kvError } = await supabase
        .from(KV_TABLE)
        .upsert({
          key: submissionId,
          value: submissionRecord  // Supabase will convert this to JSONB automatically
        }, { onConflict: 'key' })
        .select();

      if (kvError) {
        console.error('Supabase error details:', kvError);
        throw new Error(kvError.message);
      }

      console.log('✓ Successfully stored submission in Supabase:', submissionId);
      console.log('Insert result:', insertData);
    } catch (error) {
      console.error('Error storing submission in KV:', error);
      return c.json({
        success: false,
        error: 'Error al guardar la publicación: ' + (error instanceof Error ? error.message : String(error))
      }, 500);
    }

    // Create a summary for the response
    const summary = {
      id: submissionId,
      vehiculo: `${formData.marca} ${formData.modelo} ${formData.año}`,
      precio: `ARS ${Number(formData.precio).toLocaleString('es-AR')}`,
      contacto: {
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
      },
      ubicacion: `${formData.ciudad}, ${formData.provincia}`,
      plan: formData.plan.toUpperCase(),
      fotos: photoMetadata.length,
      video: !!videoMetadata,
      needsPhotoSession: formData.needsPhotoSession,
      fecha: new Date().toLocaleString('es-AR'),
    };

    console.log('Submission summary:', summary);

    // Generate payment link if Mercado Pago was selected
    let paymentLink = null;
    let paymentLinkError = null;
    if (formData.paymentMethod === 'mercadopago') {
      // Check if Mercado Pago token is configured
      const mercadoPagoToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN');

      if (!mercadoPagoToken) {
        console.warn('MERCADOPAGO_ACCESS_TOKEN not configured - payment link cannot be generated');
        paymentLinkError = 'Mercado Pago no está configurado. Te enviaremos las instrucciones de pago por email.';
      } else {
        try {
          const planPrice = getPlanPrice(formData.plan);
          const planName = getPlanName(formData.plan);

          paymentLink = await createPaymentLink({
            title: `${planName} - Tu Futuro Auto`,
            description: `Publicación de ${formData.marca} ${formData.modelo} ${formData.año}`,
            price: planPrice,
            email: formData.email,
            submissionId,
          });

          console.log('Payment link generated:', paymentLink);
        } catch (error) {
          console.error('Error generating payment link:', error);
          paymentLinkError = 'No se pudo generar el link de pago. Te contactaremos por email.';
          // Don't fail the submission if payment link generation fails
          console.log('Continuing without payment link...');
        }
      }
    }

    return c.json({
      success: true,
      message: 'Publicación recibida exitosamente',
      data: {
        submissionId,
        summary,
        paymentLink,
        paymentMethod: formData.paymentMethod,
        paymentLinkError,
        note: paymentLink
          ? 'Tu publicación ha sido registrada. Hacé clic en el link de pago para completar el proceso.'
          : paymentLinkError || 'Tu publicación ha sido registrada. Nos pondremos en contacto contigo en las próximas 24 horas para coordinar el pago.',
      },
    });

  } catch (error) {
    console.error('Error processing submission:', error);
    return c.json({
      success: false,
      error: 'Error al procesar la solicitud: ' + (error instanceof Error ? error.message : String(error))
    }, 500);
  }
});

// Get all submissions
app.get('/make-server-5cf66d9e/submissions', async (c) => {
  try {
    console.log('Fetching all submissions from Supabase...');

    const { data, error } = await supabase
      .from(KV_TABLE)
      .select('key, value')
      .like('key', 'submission_%')
      .order('key', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error);
      throw new Error(error.message);
    }

    console.log(`Found ${data?.length || 0} submissions in database`);

    // The value is already a JSONB object, no need to parse
    const submissions = (data || []).map((row: { key: string; value: any }) => {
      // If value is a string, parse it; otherwise use it directly
      return typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    });

    return c.json({
      success: true,
      count: submissions.length,
      submissions: submissions,
    });
  } catch (error) {
    console.error('Error retrieving submissions:', error);
    return c.json({
      success: false,
      error: 'Error al obtener las publicaciones: ' + (error instanceof Error ? error.message : String(error))
    }, 500);
  }
});

// Get a specific submission by ID
app.get('/make-server-5cf66d9e/submissions/:id', async (c) => {
  try {
    const id = c.req.param('id');
    console.log('Fetching submission:', id);

    const { data, error } = await supabase
      .from(KV_TABLE)
      .select('key, value')
      .eq('key', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('Submission not found:', id);
        return c.json({
          success: false,
          error: 'Publicación no encontrada'
        }, 404);
      }
      console.error('Error fetching submission:', error);
      throw new Error(error.message);
    }

    console.log('Found submission:', id);

    // The value is already a JSONB object, no need to parse
    const submission = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;

    return c.json({
      success: true,
      submission: submission,
    });
  } catch (error) {
    console.error('Error retrieving submission:', error);
    return c.json({
      success: false,
      error: 'Error al obtener la publicación: ' + (error instanceof Error ? error.message : String(error))
    }, 500);
  }
});

// Webhook for Mercado Pago notifications
app.post('/make-server-5cf66d9e/webhook/mercadopago', async (c) => {
  try {
    const body = await c.req.json();
    console.log('MercadoPago webhook received:', body);

    // MercadoPago sends the payment ID in the notification
    if (body.type === 'payment') {
      const paymentId = body.data?.id;

      if (!paymentId) {
        console.log('No payment ID in webhook');
        return c.json({ received: true });
      }

      // Get payment information
      const paymentInfo = await getPaymentInfo(paymentId);
      console.log('Payment info:', paymentInfo);

      const submissionId = paymentInfo.external_reference;
      const status = paymentInfo.status;

      // Update submission status based on payment status
      if (submissionId && status) {
        const { data: currentData, error: fetchError } = await supabase
          .from(KV_TABLE)
          .select('value')
          .eq('key', submissionId)
          .single();

        if (!fetchError && currentData) {
          const submission = typeof currentData.value === 'string'
            ? JSON.parse(currentData.value)
            : currentData.value;

          // Update payment status
          submission.paymentStatus = status;
          submission.paymentId = paymentId;
          submission.paymentDate = new Date().toISOString();

          if (status === 'approved') {
            submission.status = 'paid';
          } else if (status === 'rejected') {
            submission.status = 'payment_failed';
          } else if (status === 'pending') {
            submission.status = 'payment_pending';
          }

          // Save updated submission
          await supabase
            .from(KV_TABLE)
            .upsert({
              key: submissionId,
              value: submission,
            }, { onConflict: 'key' });

          console.log(`Updated submission ${submissionId} with payment status: ${status}`);
        }
      }
    }

    return c.json({ received: true });
  } catch (error) {
    console.error('Error processing MercadoPago webhook:', error);
    return c.json({ received: true, error: error instanceof Error ? error.message : String(error) });
  }
});

// Update submission status (publish/unpublish)
app.put('/make-server-5cf66d9e/submissions/:id/status', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const newStatus = body.status;

    console.log(`Updating submission ${id} status to: ${newStatus}`);

    if (!newStatus) {
      return c.json({
        success: false,
        error: 'El estado es requerido'
      }, 400);
    }

    // Get current submission
    const { data: currentData, error: fetchError } = await supabase
      .from(KV_TABLE)
      .select('value')
      .eq('key', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return c.json({
          success: false,
          error: 'Publicación no encontrada'
        }, 404);
      }
      throw new Error(fetchError.message);
    }

    const submission = typeof currentData.value === 'string'
      ? JSON.parse(currentData.value)
      : currentData.value;

    // Update status
    submission.status = newStatus;
    submission.statusUpdatedAt = new Date().toISOString();

    // Save updated submission
    const { error: updateError } = await supabase
      .from(KV_TABLE)
      .upsert({
        key: id,
        value: submission,
      }, { onConflict: 'key' });

    if (updateError) {
      console.error('Error updating submission status:', updateError);
      throw new Error(updateError.message);
    }

    console.log(`✓ Successfully updated submission ${id} status to: ${newStatus}`);

    return c.json({
      success: true,
      message: 'Estado actualizado exitosamente',
      submission: submission,
    });
  } catch (error) {
    console.error('Error updating submission status:', error);
    return c.json({
      success: false,
      error: 'Error al actualizar el estado: ' + (error instanceof Error ? error.message : String(error))
    }, 500);
  }
});

Deno.serve(app.fetch);
