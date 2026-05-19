import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Car, Calendar, Gauge, Fuel, Settings, MapPin, Phone, Mail, Loader, ChevronLeft, ChevronRight } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx';

interface Vehicle {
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
    puertas: string;
    descripcion: string;
  };
  photos: Array<{ name: string; size: number; type: string; url?: string; path?: string }>;
  video: { name: string; size: number; type: string; url?: string; path?: string } | null;
  status: string;
}

export default function Vehicles() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-5cf66d9e/submissions`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener los vehículos');
      }

      const result = await response.json();

      if (result.success) {
        // Filter only published vehicles
        const publishedVehicles = (result.submissions || []).filter(
          (vehicle: Vehicle) => vehicle.status === 'published'
        );
        setVehicles(publishedVehicles);
      } else {
        setError(result.error || 'Error desconocido');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: string) => {
    return `ARS ${Number(price).toLocaleString('es-AR')}`;
  };

  const formatKm = (km: string) => {
    return `${Number(km).toLocaleString('es-AR')} km`;
  };

  const nextPhoto = () => {
    if (selectedVehicle && selectedVehicle.photos.length > 0) {
      setCurrentPhotoIndex((prev) =>
        prev === selectedVehicle.photos.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevPhoto = () => {
    if (selectedVehicle && selectedVehicle.photos.length > 0) {
      setCurrentPhotoIndex((prev) =>
        prev === 0 ? selectedVehicle.photos.length - 1 : prev - 1
      );
    }
  };

  const openVehicleDetail = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setCurrentPhotoIndex(0);
  };

  const closeVehicleDetail = () => {
    setSelectedVehicle(null);
    setCurrentPhotoIndex(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-teal-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando vehículos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchVehicles()}
            className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-700 hover:text-teal-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Volver</span>
            </button>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Vehículos Disponibles
            </h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      {/* Vehicles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {vehicles.length === 0 ? (
          <div className="text-center py-16">
            <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay vehículos disponibles en este momento
            </h3>
            <p className="text-gray-600 mb-6">
              Estamos trabajando en nuevas publicaciones. Vuelve pronto para ver nuestro catálogo actualizado.
            </p>
            <button
              onClick={() => navigate('/publicar')}
              className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
            >
              ¿Querés vender tu auto?
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                onClick={() => openVehicleDetail(vehicle)}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              >
                {/* Vehicle Image */}
                <div className="relative h-48 bg-gray-200">
                  {vehicle.photos && vehicle.photos.length > 0 && vehicle.photos[0].url ? (
                    <img
                      src={vehicle.photos[0].url}
                      alt={`${vehicle.formData.marca} ${vehicle.formData.modelo}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Car className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-teal-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {formatPrice(vehicle.formData.precio)}
                  </div>
                </div>

                {/* Vehicle Info */}
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {vehicle.formData.marca} {vehicle.formData.modelo}
                  </h3>
                  <p className="text-gray-600 mb-4">{vehicle.formData.año}</p>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Gauge className="w-4 h-4 text-teal-600" />
                      <span>{formatKm(vehicle.formData.kilometraje)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Settings className="w-4 h-4 text-teal-600" />
                      <span className="capitalize">{vehicle.formData.transmision}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Fuel className="w-4 h-4 text-teal-600" />
                      <span className="capitalize">{vehicle.formData.combustible}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4 text-teal-600" />
                      <span>{vehicle.formData.ciudad}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vehicle Detail Modal */}
      {selectedVehicle && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={closeVehicleDetail}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <div className="flex justify-end p-4 border-b">
              <button
                onClick={closeVehicleDetail}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Photo Gallery */}
            {selectedVehicle.photos && selectedVehicle.photos.length > 0 && (
              <div className="relative h-96 bg-gray-200">
                {selectedVehicle.photos[currentPhotoIndex]?.url ? (
                  <img
                    src={selectedVehicle.photos[currentPhotoIndex].url}
                    alt={`${selectedVehicle.formData.marca} ${selectedVehicle.formData.modelo}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="w-24 h-24 text-gray-400" />
                  </div>
                )}

                {selectedVehicle.photos.length > 1 && (
                  <>
                    <button
                      onClick={prevPhoto}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg"
                    >
                      <ChevronLeft className="w-6 h-6 text-gray-800" />
                    </button>
                    <button
                      onClick={nextPhoto}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg"
                    >
                      <ChevronRight className="w-6 h-6 text-gray-800" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                      {currentPhotoIndex + 1} / {selectedVehicle.photos.length}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Vehicle Details */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedVehicle.formData.marca} {selectedVehicle.formData.modelo}
                  </h2>
                  <p className="text-xl text-gray-600">{selectedVehicle.formData.año}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-teal-600">
                    {formatPrice(selectedVehicle.formData.precio)}
                  </p>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-gray-500">Kilometraje</p>
                    <p className="font-semibold">{formatKm(selectedVehicle.formData.kilometraje)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-gray-500">Transmisión</p>
                    <p className="font-semibold capitalize">{selectedVehicle.formData.transmision}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Fuel className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-gray-500">Combustible</p>
                    <p className="font-semibold capitalize">{selectedVehicle.formData.combustible}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Car className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-gray-500">Color</p>
                    <p className="font-semibold capitalize">{selectedVehicle.formData.color}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedVehicle.formData.descripcion && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Descripción</h3>
                  <p className="text-gray-700 whitespace-pre-line">{selectedVehicle.formData.descripcion}</p>
                </div>
              )}

              {/* Location */}
              <div className="mb-6">
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="w-5 h-5 text-teal-600" />
                  <span>{selectedVehicle.formData.ciudad}, {selectedVehicle.formData.provincia}</span>
                </div>
              </div>

              {/* Contact */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contactar al vendedor</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-teal-600" />
                    <a
                      href={`tel:${selectedVehicle.formData.telefono}`}
                      className="text-gray-700 hover:text-teal-600 transition-colors"
                    >
                      {selectedVehicle.formData.telefono}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-teal-600" />
                    <a
                      href={`mailto:${selectedVehicle.formData.email}`}
                      className="text-gray-700 hover:text-teal-600 transition-colors"
                    >
                      {selectedVehicle.formData.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
