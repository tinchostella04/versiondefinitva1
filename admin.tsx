import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Car, Calendar, DollarSign, MapPin, User, Phone, Mail, Loader, Image, ChevronDown, ChevronUp, Eye, EyeOff, CheckCircle, Plus } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx';

interface Submission {
  id: string;
  timestamp: string;
  formData: {
    nombre: string;
    email: string;
    telefono: string;
    provincia: string;
    ciudad: string;
    marca: string;
    modelo: string;
    año: string;
    kilometraje: string;
    precio: string;
    transmision: string;
    combustible: string;
    color: string;
    plan: string;
    paymentMethod: string;
  };
  photos: Array<{ name: string; size: number; type: string; url?: string; path?: string }>;
  video: { name: string; size: number; type: string; url?: string; path?: string } | null;
  status: string;
}

export default function Admin() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedPhotos, setExpandedPhotos] = useState<{ [key: string]: boolean }>({});
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Auto-expand photos for all submissions when loaded
  useEffect(() => {
    if (submissions.length > 0) {
      const expanded: { [key: string]: boolean } = {};
      submissions.forEach(submission => {
        expanded[submission.id] = true; // Auto-expand all
      });
      setExpandedPhotos(expanded);
    }
  }, [submissions]);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-5cf66d9e/submissions`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener las publicaciones');
      }

      const result = await response.json();

      if (result.success) {
        setSubmissions(result.submissions || []);
      } else {
        setError(result.error || 'Error desconocido');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: string) => {
    return `ARS ${Number(price).toLocaleString('es-AR')}`;
  };

  const togglePhotos = (submissionId: string) => {
    setExpandedPhotos(prev => ({
      ...prev,
      [submissionId]: !prev[submissionId]
    }));
  };

  const updateStatus = async (submissionId: string, newStatus: string) => {
    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-5cf66d9e/submissions/${submissionId}/status`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (result.success) {
        // Update local state
        setSubmissions(prev => prev.map(sub =>
          sub.id === submissionId
            ? { ...sub, status: newStatus }
            : sub
        ));
        alert(`Vehículo ${newStatus === 'published' ? 'publicado' : 'despublicado'} exitosamente`);
      } else {
        alert('Error al actualizar el estado: ' + result.error);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Error al actualizar el estado');
    }
  };

  const getFilteredSubmissions = () => {
    if (statusFilter === 'all') return submissions;
    if (statusFilter === 'published') return submissions.filter(s => s.status === 'published');
    if (statusFilter === 'unpublished') return submissions.filter(s => s.status === 'unpublished');
    if (statusFilter === 'pending') return submissions.filter(s => s.status !== 'published' && s.status !== 'unpublished');
    return submissions;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-teal-600 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al inicio
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl text-gray-900 mb-2">
                Panel de Administración
              </h1>
              <p className="text-lg text-gray-600">
                Gestiona las publicaciones y decide qué vehículos mostrar en el catálogo público
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/crear-vehiculo')}
              className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Crear Publicación Manual</span>
              <span className="sm:hidden">Crear</span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-teal-600" />
            <span className="ml-3 text-gray-600">Cargando publicaciones...</span>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">Error: {error}</p>
            <button
              onClick={fetchSubmissions}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && submissions.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl text-gray-900 mb-2">No hay publicaciones aún</h3>
            <p className="text-gray-600 mb-6">
              Crea tu primera publicación de forma manual o espera a que los usuarios envíen el formulario.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate('/admin/crear-vehiculo')}
                className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Crear Publicación Manual
              </button>
              <button
                onClick={() => navigate('/publicar')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Ver Formulario Público
              </button>
            </div>
          </div>
        )}

        {/* Submissions List */}
        {!loading && !error && submissions.length > 0 && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-gray-600">
                    Total: <span className="font-semibold text-gray-900">{submissions.length}</span> publicaciones
                  </p>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span className="text-green-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />
                      Publicados: {submissions.filter(s => s.status === 'published').length}
                    </span>
                    <span className="text-gray-600">
                      Pendientes: {submissions.filter(s => s.status !== 'published' && s.status !== 'unpublished').length}
                    </span>
                    <span className="text-gray-500">
                      Despublicados: {submissions.filter(s => s.status === 'unpublished').length}
                    </span>
                  </div>
                </div>
                <button
                  onClick={fetchSubmissions}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Actualizar
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 border-t pt-4">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    statusFilter === 'all'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Todos ({submissions.length})
                </button>
                <button
                  onClick={() => setStatusFilter('published')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    statusFilter === 'published'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Publicados ({submissions.filter(s => s.status === 'published').length})
                </button>
                <button
                  onClick={() => setStatusFilter('pending')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    statusFilter === 'pending'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Pendientes ({submissions.filter(s => s.status !== 'published' && s.status !== 'unpublished').length})
                </button>
                <button
                  onClick={() => setStatusFilter('unpublished')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    statusFilter === 'unpublished'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Despublicados ({submissions.filter(s => s.status === 'unpublished').length})
                </button>
              </div>
            </div>

            {/* Info Banners */}
            {submissions.length > 0 && submissions.filter(s => s.status === 'published').length === 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-3">
                  <Eye className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-blue-900 font-semibold mb-2">¿Cómo publicar vehículos?</h4>
                    <p className="text-blue-800 text-sm mb-3">
                      Para que los vehículos aparezcan en el catálogo público, debes hacer clic en el botón "Publicar Vehículo" de cada uno.
                      Solo los vehículos con estado "Publicado" serán visibles en la página de vehículos.
                    </p>
                    <button
                      onClick={() => navigate('/vehiculos')}
                      className="text-blue-700 text-sm font-semibold hover:text-blue-900 underline"
                    >
                      Ver catálogo público →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {submissions.filter(s => s.formData.plan === 'manual').length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-3">
                  <Plus className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-orange-900 font-semibold mb-2">Publicaciones Manuales</h4>
                    <p className="text-orange-800 text-sm">
                      Las publicaciones marcadas como "MANUAL" fueron creadas directamente desde el panel de admin,
                      generalmente para vehículos que llegaron por mail, WhatsApp u otros canales.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {getFilteredSubmissions().length === 0 && (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl text-gray-900 mb-2">
                  No hay vehículos con este filtro
                </h3>
                <p className="text-gray-600">
                  Prueba con otro filtro o espera nuevas publicaciones
                </p>
              </div>
            )}

            {getFilteredSubmissions().map((submission) => (
              <div
                key={submission.id}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-6 pb-4 border-b border-gray-200">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Car className="w-6 h-6 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {submission.formData.marca} {submission.formData.modelo} {submission.formData.año}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(submission.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      submission.formData.plan === 'manual'
                        ? 'bg-orange-100 text-orange-700'
                        : submission.formData.plan === 'elite'
                        ? 'bg-purple-100 text-purple-700'
                        : submission.formData.plan === 'pro'
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {submission.formData.plan === 'manual' ? 'MANUAL' : `Plan ${submission.formData.plan.toUpperCase()}`}
                    </span>
                    {submission.formData.paymentMethod && (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        submission.formData.paymentMethod === 'mercadopago'
                          ? 'bg-blue-100 text-blue-700'
                          : submission.formData.paymentMethod === 'transferencia'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {submission.formData.paymentMethod === 'mercadopago' ? 'Mercado Pago' :
                         submission.formData.paymentMethod === 'transferencia' ? 'Transferencia' :
                         'Efectivo'}
                      </span>
                    )}
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      submission.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : submission.status === 'unpublished'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {submission.status === 'published' ? 'Publicado' :
                       submission.status === 'unpublished' ? 'Despublicado' :
                       submission.status}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mb-6 flex gap-3">
                  {submission.status !== 'published' && (
                    <button
                      onClick={() => updateStatus(submission.id, 'published')}
                      className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Publicar Vehículo</span>
                    </button>
                  )}
                  {submission.status === 'published' && (
                    <button
                      onClick={() => updateStatus(submission.id, 'unpublished')}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <EyeOff className="w-4 h-4" />
                      <span>Despublicar Vehículo</span>
                    </button>
                  )}
                  <button
                    onClick={() => window.open(`/vehiculos`, '_blank')}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Car className="w-4 h-4" />
                    <span>Ver en Catálogo Público</span>
                  </button>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Información del Vehículo */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Información del Vehículo</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Precio:</span>
                        <span className="font-semibold text-gray-900">{formatPrice(submission.formData.precio)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Kilometraje:</span>
                        <span className="text-gray-900">{Number(submission.formData.kilometraje).toLocaleString('es-AR')} km</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Transmisión:</span>
                        <span className="text-gray-900 capitalize">{submission.formData.transmision}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Combustible:</span>
                        <span className="text-gray-900 capitalize">{submission.formData.combustible}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Color:</span>
                        <span className="text-gray-900">{submission.formData.color}</span>
                      </div>
                    </div>
                  </div>

                  {/* Información de Contacto */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Información de Contacto</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{submission.formData.nombre}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <a href={`mailto:${submission.formData.email}`} className="text-teal-600 hover:underline">
                          {submission.formData.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <a href={`tel:${submission.formData.telefono}`} className="text-teal-600 hover:underline">
                          {submission.formData.telefono}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{submission.formData.ciudad}, {submission.formData.provincia}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Media Info */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-6 text-sm flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">Fotos:</span>
                      <span className="font-semibold text-gray-900">{submission.photos.length}</span>
                    </div>
                    {submission.video && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Video:</span>
                        <span className="font-semibold text-teal-600">✓ Incluido</span>
                      </div>
                    )}
                    {submission.photos.length > 0 && submission.photos.some(p => p.url) && (
                      <button
                        onClick={() => togglePhotos(submission.id)}
                        className="flex items-center gap-2 px-3 py-1 bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 transition-colors"
                      >
                        <Image className="w-4 h-4" />
                        <span>{expandedPhotos[submission.id] ? 'Ocultar' : 'Ver'} fotos</span>
                        {expandedPhotos[submission.id] ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-gray-600">ID:</span>
                      <code className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">{submission.id}</code>
                    </div>
                  </div>

                  {/* Photo Gallery */}
                  {expandedPhotos[submission.id] && submission.photos.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-semibold text-gray-900 mb-3">
                        Galería de fotos ({submission.photos.filter(p => p.url).length} disponibles)
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {submission.photos.map((photo, index) => (
                          <div key={index} className="group relative aspect-square rounded-lg overflow-hidden bg-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            {photo.url ? (
                              <>
                                <img
                                  src={photo.url}
                                  alt={`Foto ${index + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                  <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between">
                                    <span className="text-white text-xs font-medium">Foto {index + 1}</span>
                                    <a
                                      href={photo.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 bg-white text-gray-900 rounded-lg text-xs font-medium hover:bg-gray-100 transition-colors"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      Abrir
                                    </a>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center p-3">
                                <div className="text-center text-xs text-gray-500">
                                  <Image className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                  <p className="font-medium truncate">{photo.name}</p>
                                  <p className="text-gray-400 mt-1">{(photo.size / 1024).toFixed(1)} KB</p>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {submission.video && submission.video.url && (
                        <div className="mt-6">
                          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Video promocional
                          </h4>
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-900 shadow-lg">
                            <video
                              src={submission.video.url}
                              controls
                              preload="metadata"
                              className="w-full h-full object-contain"
                            >
                              Tu navegador no soporta la reproducción de video.
                            </video>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
