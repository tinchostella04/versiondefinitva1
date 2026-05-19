import { useState, useEffect } from 'react';
import { Camera, TrendingUp, Target, Check, ChevronRight, Mail, Phone, Instagram, Facebook } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ImageWithFallback } from './figma/ImageWithFallback';
import logo from 'figma:asset/a590f38f564f21579138a5e0532d9ae7f75f2e2f.png';

export default function Home() {
  const [showStickyCTA, setShowStickyCTA] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyCTA(window.scrollY > 600);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartPublishing = (plan?: string) => {
    navigate('/publicar', { state: { selectedPlan: plan } });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Tu Futuro Auto" className="h-8 sm:h-10" />
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                tu<span className="text-teal-600">futuro</span>auto.
              </h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <button
                onClick={() => navigate('/vehiculos')}
                className="text-gray-700 hover:text-teal-600 transition-colors"
              >
                Vehículos
              </button>
              <button
                onClick={() => scrollToSection('como-funciona')}
                className="text-gray-700 hover:text-teal-600 transition-colors"
              >
                Cómo Funciona
              </button>
              <button
                onClick={() => scrollToSection('planes')}
                className="text-gray-700 hover:text-teal-600 transition-colors"
              >
                Planes
              </button>
              <button
                onClick={() => scrollToSection('contacto')}
                className="text-gray-700 hover:text-teal-600 transition-colors"
              >
                Contacto
              </button>
            </nav>
            <button
              onClick={() => handleStartPublishing()}
              className="bg-teal-600 text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-teal-700 transition-colors"
            >
              Comenzar
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1661220715153-95724e5f3500?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBzdHVkaW8lMjBubyUyMHBlb3BsZXxlbnwxfHx8fDE3NzQzNzc1MDl8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Luxury car"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 to-gray-900/60"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white mb-6 leading-tight">
            Vendé tu auto más rápido<br />y a mejor precio.
          </h2>
          <p className="text-xl sm:text-2xl text-gray-200 mb-4">
            Nos encargamos de todo el marketing.
          </p>
          <p className="text-base sm:text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Fotos profesionales, publicidad estratégica y filtrado de curiosos.
          </p>
          <button
            onClick={() => handleStartPublishing()}
            className="bg-teal-600 text-white px-8 py-4 rounded-lg text-lg hover:bg-teal-700 transition-all transform hover:scale-105 inline-flex items-center gap-2"
          >
            Publicar mi auto
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="como-funciona" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-4">
              Cómo Funciona
            </h3>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Un proceso simple para resultados profesionales
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-6">
                  <Target className="w-10 h-10 text-teal-600" />
                </div>
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  1
                </div>
                <h4 className="text-xl sm:text-2xl text-gray-900 mb-4">
                  Elegí tu Plan
                </h4>
                <p className="text-gray-600">
                  Básico, Pro o Elite. Cada uno adaptado a tus necesidades y presupuesto.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-6">
                  <Camera className="w-10 h-10 text-teal-600" />
                </div>
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  2
                </div>
                <h4 className="text-xl sm:text-2xl text-gray-900 mb-4">
                  Sesión de Fotos
                </h4>
                <p className="text-gray-600">
                  Vos subís las fotos o coordinamos una sesión profesional. Nos encargamos de todo.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-6">
                  <TrendingUp className="w-10 h-10 text-teal-600" />
                </div>
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  3
                </div>
                <h4 className="text-xl sm:text-2xl text-gray-900 mb-4">
                  Publicidad y Venta
                </h4>
                <p className="text-gray-600">
                  Nos encargamos del marketing, los anuncios y el filtrado de interesados. Si tu auto se vende en 72 horas o menos después de ser publicado, cobramos una comisión del 2% sobre el precio de venta.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="planes" className="py-16 sm:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-4">
              Nuestros Planes
            </h3>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Elegí el servicio que mejor se adapte a tu auto
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Basic Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-gray-200 hover:border-teal-300 transition-colors">
              <div className="mb-6">
                <h4 className="text-2xl text-gray-900 mb-2">Básico</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">ARS 50.000</span>
                </div>
                <p className="text-gray-600 mt-2">Para ventas rápidas</p>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Hasta 10 fotos profesionales</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Publicación en 2 plataformas</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Descripción optimizada</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Duración: 30 días</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Comisión 2% si se vende en 72hs</span>
                </li>
              </ul>
              
              <button
                onClick={() => handleStartPublishing('basico')}
                className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Seleccionar Plan
              </button>
            </div>

            {/* Pro Plan - Most Popular */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-teal-600 relative transform md:scale-105 hover:scale-110 transition-transform">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-teal-600 text-white px-6 py-2 rounded-full text-sm font-semibold">
                MÁS POPULAR
              </div>
              
              <div className="mb-6">
                <h4 className="text-2xl text-gray-900 mb-2">Pro</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">ARS 90.000</span>
                </div>
                <p className="text-gray-600 mt-2">La mejor relación calidad-precio</p>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Hasta 20 fotos profesionales</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Sesión de fotos a domicilio</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Publicación en 5 plataformas</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Video promocional de 30 segundos</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Gestión de consultas y filtrado</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Duración: 60 días</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Comisión 2% si se vende en 72hs</span>
                </li>
              </ul>
              
              <button
                onClick={() => handleStartPublishing('pro')}
                className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition-colors"
              >
                Seleccionar Plan
              </button>
            </div>

            {/* Elite Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-gray-200 hover:border-teal-300 transition-colors">
              <div className="mb-6">
                <h4 className="text-2xl text-gray-900 mb-2">Elite</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">ARS 150.000</span>
                </div>
                <p className="text-gray-600 mt-2">Servicio premium completo</p>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Fotos profesionales ilimitadas</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Sesión de fotos premium con edición</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Publicación en todas las plataformas</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Video promocional profesional 60 seg.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Campaña publicitaria en redes sociales</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Gestión completa de ventas</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Duración: 90 días</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Comisión 2% si se vende en 72hs</span>
                </li>
              </ul>
              
              <button
                onClick={() => handleStartPublishing('elite')}
                className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Seleccionar Plan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-4">
              Autos que vendimos
            </h3>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Powered by tufuturoauto
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {/* Listing 1 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1773609689026-062b9216661a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBzZWRhbiUyMGNsZWFuJTIwd2hpdGV8ZW58MXx8fHwxNzc0Mzc2NDIyfDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Modern sedan"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h5 className="text-xl text-gray-900 mb-2">Toyota Corolla 2022</h5>
                <p className="text-gray-600 mb-4">45.000 km • Manual • Nafta</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl text-teal-600">ARS 28.500.000</span>
                </div>
              </div>
            </div>

            {/* Listing 2 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1645856123707-14a802159b25?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBjYXIlMjBibHVlJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc3NDM3NjQyMnww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Sports car"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h5 className="text-xl text-gray-900 mb-2">BMW 330i 2021</h5>
                <p className="text-gray-600 mb-4">28.000 km • Automático • Nafta</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl text-teal-600">ARS 55.000.000</span>
                </div>
              </div>
            </div>

            {/* Listing 3 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1622645526171-32f4cec59deb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibGFjayUyMFNVViUyMHBob3RvZ3JhcGh5JTIwY2xlYW58ZW58MXx8fHwxNzc0Mzc2NDI1fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Black SUV"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h5 className="text-xl text-gray-900 mb-2">Audi Q5 2023</h5>
                <p className="text-gray-600 mb-4">12.000 km • Automático • Híbrido</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl text-teal-600">ARS 75.000.000</span>
                </div>
              </div>
            </div>

            {/* Listing 4 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1773141980034-034778e587fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWQlMjBjYXIlMjBwaG90b2dyYXBoeSUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NzQzNzc0MjN8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Red car"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h5 className="text-xl text-gray-900 mb-2">Chevrolet Cruze 2020</h5>
                <p className="text-gray-600 mb-4">62.000 km • Automático • Nafta</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl text-teal-600">ARS 20.000.000</span>
                </div>
              </div>
            </div>
          </div>

          {/* CTA to see all vehicles */}
          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/vehiculos')}
              className="bg-teal-600 text-white px-8 py-4 rounded-lg text-lg hover:bg-teal-700 transition-all transform hover:scale-105 inline-flex items-center gap-2"
            >
              Ver todos los vehículos disponibles
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            {/* Brand */}
            <div>
              <img src={logo} alt="Tu Futuro Auto" className="h-12 mb-4" />
              <p className="text-gray-400">
                Marketing profesional para vender tu auto más rápido y a mejor precio.
              </p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => navigate('/admin')}
                  className="block text-sm text-gray-500 hover:text-teal-400 transition-colors"
                >
                  Panel de Administración →
                </button>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h5 className="text-lg font-semibold mb-4">Contacto</h5>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-teal-400" />
                  <a href="mailto:info@tufuturoauto.com" className="text-gray-400 hover:text-white transition-colors">
                    info@tufuturoauto.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-teal-400" />
                  <a href="tel:+5493413215119" className="text-gray-400 hover:text-white transition-colors">
                    +54 9 341 321 5119
                  </a>
                </div>
              </div>
            </div>

            {/* Social */}
            <div>
              <h5 className="text-lg font-semibold mb-4">Seguinos</h5>
              <div className="flex gap-4">
                <a href="https://www.instagram.com/tufuturoaut0/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition-colors">
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Legal Disclaimer */}
          <div className="border-t border-gray-800 pt-8">
            <h6 className="font-semibold mb-3">Aviso Legal</h6>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              tufuturoauto es un servicio de marketing y publicidad automotriz. No somos concesionario ni intermediarios en la compraventa de vehículos. 
              Actuamos exclusivamente como agencia de marketing, brindando servicios de fotografía, publicidad y gestión de anuncios. 
              La transacción de compraventa se realiza directamente entre vendedor y comprador. No nos responsabilizamos por el estado del vehículo, 
              documentación, ni por cualquier aspecto legal o mecánico del mismo. El vendedor es el único responsable de la veracidad de la información 
              publicada y del cumplimiento de las obligaciones legales correspondientes. Nuestros servicios no incluyen asesoramiento legal, financiero 
              o mecánico. Al contratar nuestros servicios, el cliente acepta estos términos y condiciones.
            </p>
            <p className="text-sm text-gray-500">
              © 2026 tufuturoauto. Todos los derechos reservados. Santa Fe, Argentina.
            </p>
          </div>
        </div>
      </footer>

      {/* Sticky CTA Button */}
      <button
        onClick={() => handleStartPublishing()}
        className={`fixed bottom-8 right-8 bg-teal-600 text-white px-6 py-4 rounded-full shadow-2xl hover:bg-teal-700 transition-all transform hover:scale-110 flex items-center gap-2 z-50 ${
          showStickyCTA ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <span className="hidden sm:inline">Publicar mi auto</span>
        <span className="sm:hidden">Comenzar</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}