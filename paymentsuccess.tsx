import { useNavigate, useSearchParams } from 'react-router';
import { CheckCircle } from 'lucide-react';
import { useEffect } from 'react';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paymentId = searchParams.get('payment_id');
  const externalReference = searchParams.get('external_reference');

  useEffect(() => {
    // Auto redirect after 5 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          ¡Pago Exitoso!
        </h1>

        <p className="text-lg text-gray-600 mb-6">
          Tu pago ha sido procesado correctamente.
        </p>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-left">
          <div className="space-y-2 text-sm">
            {paymentId && (
              <div>
                <span className="text-gray-600">ID de Pago:</span>
                <p className="font-mono text-gray-900">{paymentId}</p>
              </div>
            )}
            {externalReference && (
              <div>
                <span className="text-gray-600">Referencia:</span>
                <p className="font-mono text-gray-900">{externalReference}</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 text-sm text-gray-600 mb-6">
          <p>✓ Recibimos tu pago correctamente</p>
          <p>✓ Te enviamos un email con la confirmación</p>
          <p>✓ Comenzaremos a trabajar en tu publicación</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Volver al Inicio
          </button>
          <p className="text-xs text-gray-500">
            Serás redirigido automáticamente en 5 segundos...
          </p>
        </div>
      </div>
    </div>
  );
}
