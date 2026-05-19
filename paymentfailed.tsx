import { useNavigate, useSearchParams } from 'react-router';
import { XCircle } from 'lucide-react';

export default function PaymentFailed() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const externalReference = searchParams.get('external_reference');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-12 h-12 text-red-600" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Pago Rechazado
        </h1>

        <p className="text-lg text-gray-600 mb-6">
          No pudimos procesar tu pago. Por favor, intentá nuevamente.
        </p>

        {externalReference && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 text-left">
            <div className="text-sm">
              <span className="text-gray-600">Referencia:</span>
              <p className="font-mono text-gray-900">{externalReference}</p>
            </div>
          </div>
        )}

        <div className="space-y-3 text-sm text-gray-600 mb-6">
          <p>Posibles causas:</p>
          <ul className="text-left space-y-1 ml-6 list-disc">
            <li>Fondos insuficientes</li>
            <li>Datos de tarjeta incorrectos</li>
            <li>Límite de compra excedido</li>
            <li>Problemas con el banco emisor</li>
          </ul>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/publicar')}
            className="w-full px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Intentar Nuevamente
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Volver al Inicio
          </button>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          También podés elegir otro método de pago contactándonos.
        </p>
      </div>
    </div>
  );
}
