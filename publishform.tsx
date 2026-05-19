import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Upload, X, ArrowLeft, Check, Camera, Video, Megaphone } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx';

interface LocationState {
  selectedPlan?: string;
}

// Plan specifications
const planSpecs = {
  basico: {
    name: 'Básico',
    price: 'ARS 50.000',
    maxPhotos: 10,
    platforms: 2,
    duration: 30,
    hasPhotoSession: false,
    hasVideo: false,
    videoDuration: 0,
    hasConsultationManagement: false,
    hasSocialMediaCampaign: false,
    hasSalesManagement: false,
    hasCommission: true,
  },
  pro: {
    name: 'Pro',
    price: 'ARS 90.000',
    maxPhotos: 20,
    platforms: 5,
    duration: 60,
    hasPhotoSession: true,
    hasVideo: true,
    videoDuration: 30,
    hasConsultationManagement: true,
    hasSocialMediaCampaign: false,
    hasSalesManagement: false,
    hasCommission: true,
  },
  elite: {
    name: 'Elite',
    price: 'ARS 150.000',
    maxPhotos: Infinity,
    platforms: 'todas',
    duration: 90,
    hasPhotoSession: true,
    photoSessionType: 'premium',
    hasVideo: true,
    videoDuration: 60,
    hasConsultationManagement: true,
    hasSocialMediaCampaign: true,
    hasSalesManagement: true,
    hasCommission: true,
  },
};

export default function PublishForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedPlan } = (location.state as LocationState) || {};

  const [step, setStep] = useState(selectedPlan ? 1 : 0); // Start at 0 if no plan selected
  const [formData, setFormData] = useState({
    // Datos personales
    nombre: '',
    email: '',
    telefono: '',

    // Datos del vehículo
    marca: '',
    modelo: '',
    año: '',
    kilometraje: '',
    transmision: 'manual',
    combustible: 'nafta',
    precio: '',

    // Detalles adicionales
    descripcion: '',
    color: '',
    puertas: '4',

    // Ubicación
    provincia: '',
    ciudad: '',

    // Plan
    plan: selectedPlan || '',
  });

  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [needsPhotoSession, setNeedsPhotoSession] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'mercadopago' | 'transferencia' | ''>('');

  const currentPlanSpecs = formData.plan
    ? planSpecs[formData.plan as keyof typeof planSpecs]
    : planSpecs.pro; // Default to pro if no plan selected

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Agregar nuevas fotos
    setPhotos([...photos, ...files]);
    
    // Crear previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
  };

  const handleConfirmSubmit = async () => {
    // Check if environment variables are set
    if (!projectId || !publicAnonKey) {
      console.error('Missing environment variables:', { projectId, publicAnonKey: publicAnonKey ? '[SET]' : '[NOT SET]' });
      alert('Error de configuración: Las variables de entorno de Supabase no están configuradas. Por favor contacta al administrador.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData to send files and data
      const submitData = new FormData();

      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        submitData.append(key, String(value));
      });

      // Add needsPhotoSession flag
      submitData.append('needsPhotoSession', String(needsPhotoSession));

      // Add payment method
      submitData.append('paymentMethod', paymentMethod);

      // Add photos
      photos.forEach((photo, index) => {
        submitData.append(`photo_${index}`, photo);
      });

      // Add video if exists
      if (videoFile) {
        submitData.append('video', videoFile);
      }

      const url = `https://${projectId}.supabase.co/functions/v1/make-server-5cf66d9e/submit-publication`;
      console.log('Submitting to:', url);
      console.log('Form data:', {
        ...formData,
        photosCount: photos.length,
        hasVideo: !!videoFile,
      });

      // Send to backend
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: submitData,
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error response:', errorText);

        let errorMessage;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error || errorText;
        } catch {
          errorMessage = errorText || `Error del servidor (${response.status})`;
        }

        alert(`Error del servidor: ${errorMessage}`);
        return;
      }

      const result = await response.json();
      console.log('Server response:', result);

      if (result.success) {
        const submissionId = result.data?.submissionId || 'N/A';
        const note = result.data?.note || '';
        const paymentLink = result.data?.paymentLink;
        const paymentMethod = result.data?.paymentMethod;
        const paymentLinkError = result.data?.paymentLinkError;

        // If there's a payment link (Mercado Pago), redirect to it
        if (paymentLink && paymentMethod === 'mercadopago') {
          const confirmPayment = confirm(
            `¡Publicación registrada exitosamente!\n\n` +
            `ID de referencia: ${submissionId}\n\n` +
            `Ahora serás redirigido a Mercado Pago para completar el pago de forma segura.\n\n` +
            `¿Proceder con el pago?`
          );

          if (confirmPayment) {
            // Redirect to Mercado Pago
            window.location.href = paymentLink;
          } else {
            // User declined, show message and go home
            alert('Podés completar el pago más tarde desde el email que te enviaremos.');
            navigate('/', { state: { submissionSuccess: true, submissionId } });
          }
        } else {
          // Other payment methods or Mercado Pago without link
          const message = paymentLinkError
            ? `¡Publicación registrada exitosamente!\n\n` +
              `ID de referencia: ${submissionId}\n\n` +
              `⚠️ ${paymentLinkError}\n\n` +
              `Gracias por confiar en Tu Futuro Auto.`
            : `¡Publicación registrada exitosamente!\n\n` +
              `ID de referencia: ${submissionId}\n\n` +
              `${note}\n\n` +
              `Gracias por confiar en Tu Futuro Auto.`;

          alert(message);
          navigate('/', { state: { submissionSuccess: true, submissionId } });
        }
      } else {
        alert(`Error al crear la publicación: ${result.error || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error submitting form:', error);

      // More detailed error messages
      let errorMessage = 'Error desconocido';
      if (error instanceof TypeError && error.message === 'Load failed') {
        errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet o contacta al administrador.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      alert(`Error al enviar el formulario: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
      setShowConfirmation(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmation(true);
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const getPlanPrice = () => {
    switch (formData.plan) {
      case 'basico':
        return 'ARS 50.000';
      case 'pro':
        return 'ARS 90.000';
      case 'elite':
        return 'ARS 150.000';
      default:
        return 'ARS 90.000';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-teal-600 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al inicio
          </button>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl text-gray-900 mb-2">
                {step === 0 ? 'Elegí tu plan' : 'Publicá tu auto'}
              </h1>
              <p className="text-lg text-gray-600">
                {step === 0
                  ? 'Seleccioná el plan que mejor se adapte a tus necesidades'
                  : 'Completá el formulario y nos encargaremos del resto'}
              </p>
            </div>
            {step > 0 && formData.plan && (
              <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-lg px-4 py-2">
                <Megaphone className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-teal-700">Plan seleccionado</p>
                  <p className="font-semibold text-teal-900">
                    {formData.plan.charAt(0).toUpperCase() + formData.plan.slice(1)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Progress Steps - Only show after plan selection */}
        {step > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className="flex items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      s <= step
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {s < step ? <Check className="w-5 h-5" /> : s}
                  </div>
                  {s < 5 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        s < step ? 'bg-teal-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs sm:text-sm">
              <span className="text-gray-600">Personales</span>
              <span className="text-gray-600">Vehículo</span>
              <span className="text-gray-600">Fotos</span>
              <span className="text-gray-600">Pago</span>
              <span className="text-gray-600">Confirmar</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          {/* Step 0: Selección de Plan */}
          {step === 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Elegí tu plan</h2>
              <p className="text-gray-600 mb-8">
                Seleccioná el plan que mejor se adapte a tus necesidades
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Plan Básico */}
                <div
                  onClick={() => {
                    setFormData({ ...formData, plan: 'basico' });
                  }}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    formData.plan === 'basico'
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Básico</h3>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      formData.plan === 'basico'
                        ? 'border-teal-600 bg-teal-600'
                        : 'border-gray-300'
                    }`}>
                      {formData.plan === 'basico' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    ARS 50.000
                  </div>
                  <p className="text-xs text-gray-500 mb-4">Para ventas rápidas</p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Hasta 10 fotos profesionales</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Publicación en 2 plataformas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Descripción optimizada</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Duración: 30 días</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Comisión 2% si se vende en 72hs</span>
                    </li>
                  </ul>
                </div>

                {/* Plan Pro */}
                <div
                  onClick={() => {
                    setFormData({ ...formData, plan: 'pro' });
                  }}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all relative ${
                    formData.plan === 'pro'
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                    RECOMENDADO
                  </div>
                  <div className="flex items-center justify-between mb-4 mt-2">
                    <h3 className="text-xl font-bold text-gray-900">Pro</h3>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      formData.plan === 'pro'
                        ? 'border-teal-600 bg-teal-600'
                        : 'border-gray-300'
                    }`}>
                      {formData.plan === 'pro' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    ARS 90.000
                  </div>
                  <p className="text-xs text-gray-500 mb-4">La mejor relación calidad-precio</p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Hasta 20 fotos profesionales</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Sesión de fotos a domicilio</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Publicación en 5 plataformas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Video promocional de 30 segundos</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Gestión de consultas y filtrado</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Duración: 60 días</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Comisión 2% si se vende en 72hs</span>
                    </li>
                  </ul>
                </div>

                {/* Plan Elite */}
                <div
                  onClick={() => {
                    setFormData({ ...formData, plan: 'elite' });
                  }}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    formData.plan === 'elite'
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Elite</h3>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      formData.plan === 'elite'
                        ? 'border-teal-600 bg-teal-600'
                        : 'border-gray-300'
                    }`}>
                      {formData.plan === 'elite' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    ARS 150.000
                  </div>
                  <p className="text-xs text-gray-500 mb-4">Servicio premium completo</p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Fotos profesionales ilimitadas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Sesión de fotos premium con edición</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Publicación en todas las plataformas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Video promocional profesional 60 seg.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Campaña publicitaria en redes sociales</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Gestión completa de ventas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Duración: 90 días</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Comisión 2% si se vende en 72hs</span>
                    </li>
                  </ul>
                </div>
              </div>

              {!formData.plan && (
                <p className="text-red-600 text-sm text-center">
                  Por favor seleccioná un plan para continuar
                </p>
              )}
            </div>
          )}

          {/* Step 1: Datos Personales */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Tus datos de contacto</h2>
              
              <div>
                <label htmlFor="nombre" className="block text-sm text-gray-700 mb-2">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  required
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="Juan Pérez"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="juan@email.com"
                />
              </div>

              <div>
                <label htmlFor="telefono" className="block text-sm text-gray-700 mb-2">
                  Teléfono *
                </label>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  required
                  value={formData.telefono}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="+54 9 11 1234-5678"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="provincia" className="block text-sm text-gray-700 mb-2">
                    Provincia *
                  </label>
                  <input
                    type="text"
                    id="provincia"
                    name="provincia"
                    required
                    value={formData.provincia}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="Santa Fe"
                  />
                </div>

                <div>
                  <label htmlFor="ciudad" className="block text-sm text-gray-700 mb-2">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    id="ciudad"
                    name="ciudad"
                    required
                    value={formData.ciudad}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="Rosario"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Datos del Vehículo */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Información del vehículo</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="marca" className="block text-sm text-gray-700 mb-2">
                    Marca *
                  </label>
                  <input
                    type="text"
                    id="marca"
                    name="marca"
                    required
                    value={formData.marca}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="Toyota"
                  />
                </div>

                <div>
                  <label htmlFor="modelo" className="block text-sm text-gray-700 mb-2">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    id="modelo"
                    name="modelo"
                    required
                    value={formData.modelo}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="Corolla"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="año" className="block text-sm text-gray-700 mb-2">
                    Año *
                  </label>
                  <input
                    type="number"
                    id="año"
                    name="año"
                    required
                    min="1980"
                    max="2026"
                    value={formData.año}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="2022"
                  />
                </div>

                <div>
                  <label htmlFor="kilometraje" className="block text-sm text-gray-700 mb-2">
                    Kilometraje *
                  </label>
                  <input
                    type="number"
                    id="kilometraje"
                    name="kilometraje"
                    required
                    value={formData.kilometraje}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="45000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="transmision" className="block text-sm text-gray-700 mb-2">
                    Transmisión *
                  </label>
                  <select
                    id="transmision"
                    name="transmision"
                    required
                    value={formData.transmision}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  >
                    <option value="manual">Manual</option>
                    <option value="automatico">Automático</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="combustible" className="block text-sm text-gray-700 mb-2">
                    Combustible *
                  </label>
                  <select
                    id="combustible"
                    name="combustible"
                    required
                    value={formData.combustible}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  >
                    <option value="nafta">Nafta</option>
                    <option value="diesel">Diesel</option>
                    <option value="gnc">GNC</option>
                    <option value="hibrido">Híbrido</option>
                    <option value="electrico">Eléctrico</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="color" className="block text-sm text-gray-700 mb-2">
                    Color *
                  </label>
                  <input
                    type="text"
                    id="color"
                    name="color"
                    required
                    value={formData.color}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                    placeholder="Blanco"
                  />
                </div>

                <div>
                  <label htmlFor="puertas" className="block text-sm text-gray-700 mb-2">
                    Cantidad de puertas *
                  </label>
                  <select
                    id="puertas"
                    name="puertas"
                    required
                    value={formData.puertas}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  >
                    <option value="2">2 puertas</option>
                    <option value="3">3 puertas</option>
                    <option value="4">4 puertas</option>
                    <option value="5">5 puertas</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="precio" className="block text-sm text-gray-700 mb-2">
                  Precio esperado (ARS) *
                </label>
                <input
                  type="number"
                  id="precio"
                  name="precio"
                  required
                  value={formData.precio}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="28500000"
                />
              </div>

              <div>
                <label htmlFor="descripcion" className="block text-sm text-gray-700 mb-2">
                  Descripción adicional
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  rows={4}
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="Detalles adicionales, equipamiento, estado general, etc."
                />
              </div>
            </div>
          )}

          {/* Step 3: Fotos */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Contenido multimedia</h2>
              
              {/* Plan Features Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Tu plan incluye:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• {currentPlanSpecs.maxPhotos === Infinity ? 'Fotos ilimitadas' : `Hasta ${currentPlanSpecs.maxPhotos} fotos profesionales`}</li>
                  {currentPlanSpecs.hasPhotoSession && (
                    <li>• Sesión de fotos {formData.plan === 'elite' ? 'premium con edición' : 'a domicilio'}</li>
                  )}
                  {currentPlanSpecs.hasVideo && (
                    <li>• Video promocional de {currentPlanSpecs.videoDuration} segundos</li>
                  )}
                </ul>
              </div>

              {/* Photo Session Option */}
              {currentPlanSpecs.hasPhotoSession && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Camera className="w-6 h-6 text-teal-600 mt-1" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Sesión de fotos profesional</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        {formData.plan === 'elite' 
                          ? 'Incluís una sesión de fotos premium con edición profesional a domicilio.'
                          : 'Incluís una sesión de fotos profesional a domicilio.'}
                      </p>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={needsPhotoSession}
                          onChange={(e) => setNeedsPhotoSession(e.target.checked)}
                          className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                        />
                        <span className="text-sm text-gray-700">
                          Quiero coordinar la sesión de fotos profesional
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Photo Upload */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-3">
                  {currentPlanSpecs.hasPhotoSession 
                    ? 'O subí tus propias fotos' 
                    : 'Subí las fotos de tu vehículo'}
                </h4>
                
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors">
                  <input
                    type="file"
                    id="photos"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    disabled={photoPreviews.length >= currentPlanSpecs.maxPhotos}
                    className="hidden"
                  />
                  <label
                    htmlFor="photos"
                    className={`flex flex-col items-center ${photoPreviews.length >= currentPlanSpecs.maxPhotos ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="text-lg text-gray-700 mb-2">
                      {photoPreviews.length >= currentPlanSpecs.maxPhotos 
                        ? `Límite alcanzado (${currentPlanSpecs.maxPhotos} fotos)`
                        : 'Hacé clic para subir fotos'}
                    </span>
                    <span className="text-sm text-gray-500">
                      O arrastrá y soltá las imágenes aquí
                    </span>
                    <span className="text-xs text-gray-400 mt-2">
                      PNG, JPG hasta 10MB cada una • {photoPreviews.length}/{currentPlanSpecs.maxPhotos === Infinity ? '∞' : currentPlanSpecs.maxPhotos} fotos
                    </span>
                  </label>
                </div>

                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                    {photoPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Video Upload for Pro and Elite */}
              {currentPlanSpecs.hasVideo && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Video className="w-6 h-6 text-teal-600 mt-1" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Video promocional</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Tu plan incluye un video promocional profesional de {currentPlanSpecs.videoDuration} segundos.
                        Si tenés material propio, podés subirlo aquí, o nosotros lo creamos por vos.
                      </p>
                      <input
                        type="file"
                        id="video"
                        accept="video/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setVideoFile(file);
                        }}
                        className="text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                      />
                      {videoFile && (
                        <p className="text-sm text-green-600 mt-2">
                          ✓ Video cargado: {videoFile.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-600">
                {!currentPlanSpecs.hasPhotoSession && photoPreviews.length === 0
                  ? 'Es importante que subas fotos de calidad para destacar tu vehículo.'
                  : currentPlanSpecs.hasPhotoSession && !needsPhotoSession && photoPreviews.length === 0
                  ? 'Podés saltear este paso si preferís que nos encarguemos de la sesión fotográfica.'
                  : ''}
              </p>
            </div>
          )}

          {/* Step 4: Método de Pago */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Método de pago</h2>
              <p className="text-gray-600 mb-6">
                Seleccioná cómo querés pagar tu plan <span className="font-semibold text-teal-600">{currentPlanSpecs?.name}</span> de {currentPlanSpecs?.price}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mercado Pago */}
                <div
                  onClick={() => setPaymentMethod('mercadopago')}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    paymentMethod === 'mercadopago'
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#009EE3"/>
                          <path d="M12 6v6l4 2" stroke="#009EE3" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Mercado Pago</h3>
                        <p className="text-xs text-gray-500">Pago online seguro</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'mercadopago'
                        ? 'border-teal-600 bg-teal-600'
                        : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'mercadopago' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Tarjeta de crédito/débito</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Pagá en cuotas sin interés</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Confirmación inmediata</span>
                    </li>
                  </ul>
                  {paymentMethod === 'mercadopago' && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-600">
                        Serás redirigido a Mercado Pago para completar el pago de forma segura
                      </p>
                    </div>
                  )}
                </div>

                {/* Transferencia Bancaria */}
                <div
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    paymentMethod === 'transferencia'
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" stroke="#10b981" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Transferencia</h3>
                        <p className="text-xs text-gray-500">Pago por CBU/CVU</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'transferencia'
                        ? 'border-teal-600 bg-teal-600'
                        : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'transferencia' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Sin comisiones</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Desde tu banco</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>Confirmación en 24-48hs</span>
                    </li>
                  </ul>
                  {paymentMethod === 'transferencia' && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-600">
                        Te enviaremos los datos bancarios por email para que realices la transferencia
                      </p>
                    </div>
                  )}
                </div>

              </div>

              {!paymentMethod && (
                <p className="text-red-600 text-sm text-center">
                  Por favor seleccioná un método de pago para continuar
                </p>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Importante:</strong> El pago se realiza después de que confirmemos tu publicación. Te contactaremos dentro de las 24 horas para coordinar.
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Confirmación */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-2xl text-gray-900 mb-6">Confirmar publicación</h2>

              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <h3 className="text-lg text-gray-900">Resumen de tu publicación</h3>

                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">Vehículo:</span> <span className="text-gray-900">{formData.marca} {formData.modelo} {formData.año}</span></p>
                  <p><span className="text-gray-600">Kilometraje:</span> <span className="text-gray-900">{formData.kilometraje} km</span></p>
                  <p><span className="text-gray-600">Precio esperado:</span> <span className="text-gray-900">ARS {Number(formData.precio).toLocaleString('es-AR')}</span></p>
                  <p><span className="text-gray-600">Ubicación:</span> <span className="text-gray-900">{formData.ciudad}, {formData.provincia}</span></p>
                  <p><span className="text-gray-600">Contacto:</span> <span className="text-gray-900">{formData.email} / {formData.telefono}</span></p>
                  <p><span className="text-gray-600">Fotos subidas:</span> <span className="text-gray-900">{photoPreviews.length}</span></p>
                </div>
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-teal-900">
                  <strong>Plan seleccionado:</strong> Plan {currentPlanSpecs.name}
                </p>
                <p className="text-sm text-teal-900">
                  <strong>Inversión:</strong> {currentPlanSpecs.price}
                </p>
                <p className="text-sm text-teal-900">
                  <strong>Método de pago:</strong> {
                    paymentMethod === 'mercadopago' ? 'Mercado Pago (Tarjeta)' :
                    paymentMethod === 'transferencia' ? 'Transferencia Bancaria' :
                    'No seleccionado'
                  }
                </p>
                
                <div className="border-t border-teal-200 pt-3 mt-3">
                  <p className="text-sm font-semibold text-teal-900 mb-2">Tu plan incluye:</p>
                  <ul className="text-sm text-teal-800 space-y-1">
                    <li>✓ {currentPlanSpecs.maxPhotos === Infinity ? 'Fotos profesionales ilimitadas' : `Hasta ${currentPlanSpecs.maxPhotos} fotos profesionales`}</li>
                    {currentPlanSpecs.hasPhotoSession && (
                      <li>✓ Sesión de fotos {formData.plan === 'elite' ? 'premium con edición' : 'a domicilio'}</li>
                    )}
                    <li>✓ Publicación en {typeof currentPlanSpecs.platforms === 'number' ? currentPlanSpecs.platforms : currentPlanSpecs.platforms} plataforma{typeof currentPlanSpecs.platforms === 'number' && currentPlanSpecs.platforms > 1 ? 's' : ''}</li>
                    {currentPlanSpecs.hasVideo && (
                      <li>✓ Video promocional profesional de {currentPlanSpecs.videoDuration} segundos</li>
                    )}
                    {currentPlanSpecs.hasConsultationManagement && (
                      <li>✓ Gestión de consultas y filtrado de interesados</li>
                    )}
                    {currentPlanSpecs.hasSocialMediaCampaign && (
                      <li>✓ Campaña publicitaria en redes sociales</li>
                    )}
                    {currentPlanSpecs.hasSalesManagement && (
                      <li>✓ Gestión completa de ventas</li>
                    )}
                    <li>✓ Duración del servicio: {currentPlanSpecs.duration} días</li>
                    {currentPlanSpecs.hasCommission && (
                      <li>✓ Comisión del 2% si se vende en 72 horas o menos</li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-900">
                  Al enviar este formulario, aceptás nuestros términos y condiciones. Nos pondremos en contacto con vos en las próximas 24 horas para coordinar el pago y los siguientes pasos.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            {step > 0 && (
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Anterior
              </button>
            )}

            {step === 0 && (
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 0 && !formData.plan) {
                    alert('Por favor seleccioná un plan para continuar');
                    return;
                  }
                  if (step === 4 && !paymentMethod) {
                    alert('Por favor seleccioná un método de pago para continuar');
                    return;
                  }
                  // Si está en el paso 4 y seleccionó Mercado Pago, enviar directamente
                  if (step === 4 && paymentMethod === 'mercadopago') {
                    setShowConfirmation(true);
                    return;
                  }
                  nextStep();
                }}
                className="ml-auto px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
              >
                {step === 0 ? 'Continuar con este plan' : step === 4 && paymentMethod === 'mercadopago' ? 'Ir a Mercado Pago' : 'Siguiente'}
              </button>
            ) : (
              <button
                type="submit"
                className="ml-auto px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2"
              >
                Enviar publicación
                <Check className="w-5 h-5" />
              </button>
            )}
          </div>
        </form>

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 animate-in fade-in zoom-in duration-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-teal-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {paymentMethod === 'mercadopago' ? '¿Proceder al pago?' : '¿Confirmar publicación?'}
                </h3>
                <p className="text-gray-600">
                  {paymentMethod === 'mercadopago'
                    ? 'Serás redirigido a Mercado Pago para completar el pago de forma segura.'
                    : 'Estás a punto de enviar tu publicación. Verificá que todos los datos sean correctos.'}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Vehículo:</span>
                  <span className="font-semibold text-gray-900">
                    {formData.marca} {formData.modelo} {formData.año}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Precio:</span>
                  <span className="font-semibold text-gray-900">
                    ARS {Number(formData.precio).toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan:</span>
                  <span className="font-semibold text-teal-600">
                    {formData.plan.charAt(0).toUpperCase() + formData.plan.slice(1)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pago:</span>
                  <span className="font-semibold text-gray-900">
                    {paymentMethod === 'mercadopago' ? 'Mercado Pago' : 'Transferencia'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fotos:</span>
                  <span className="font-semibold text-gray-900">
                    {photoPreviews.length}
                  </span>
                </div>
              </div>

              {paymentMethod === 'mercadopago' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-900 text-center">
                    💳 Serás redirigido a Mercado Pago para pagar <strong>{currentPlanSpecs.price}</strong> de forma segura
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmation(false)}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{paymentMethod === 'mercadopago' ? 'Procesando...' : 'Enviando...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      <span>{paymentMethod === 'mercadopago' ? 'Ir a Mercado Pago' : 'Confirmar y Enviar'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}