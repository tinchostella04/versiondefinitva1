import { useNavigate, useSearchParams } from 'react-router';
import { Clock } from 'lucide-react';

export default function PaymentPending() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const externalReference = searchParams.get('external_reference');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-12 h-12 text-yellow-600" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Pago Pendiente
        </h1>

        <p className="text-lg text-gray-600 mb-6">
          Tu pago está siendo procesado. Te notificaremos cuando se confirme.
        </p>

        {externalReference && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
            <div className="text-sm">
              <span className="text-gray-600">Referencia:</span>
              <p className="font-mono text-gray-900">{externalReference}</p>
            </div>
          </div>
        )}

        <div className="space-y-3 text-sm text-gray-600 mb-6">
          <p>¿Qué significa esto?</p>
          <ul className="text-left space-y-2 ml-6 list-disc">
            <li>Tu pago está en proceso de verificación</li>
            <li>Puede demorar hasta 48 horas en confirmarse</li>
            <li>Te enviaremos un email cuando se confirme</li>
            <li>No es necesario que hagas nada más</li>
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-900">
            <strong>Importante:</strong> Tu publicación ya está registrada. Comenzaremos a trabajar en ella una vez que se confirme el pago.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Volver al Inicio
          </button>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          Si tenés alguna duda, contactanos a info@tufuturoauto.com
        </p>
      </div>
    </div>
  );
}
