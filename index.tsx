import { useState, useMemo, FC, FormEvent, ChangeEvent, ReactNode, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { Search, MapPin, BedDouble, Bath, Home, Building, Land, ChevronDown, Phone, Mail, Facebook, Twitter, Instagram, ArrowLeft, Ruler } from 'lucide-react';

// TIPOS Y DATOS DE MUESTRA
// =======================

type PropertyType = 'Casa' | 'Apartamento' | 'Terreno';

type Property = {
  id: number;
  title: string;
  location: string;
  price: number;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area: number; // en m²
  imageUrl: string;
  description: string;
};

const placeholderImageUrl = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1170&auto=format&fit=crop';

const mockProperties: Property[] = [
  { id: 1, title: 'Villa Moderna con Piscina', location: 'Marbella, Málaga', price: 1200000, type: 'Casa', bedrooms: 4, bathrooms: 3, area: 350, imageUrl: placeholderImageUrl, description: 'Espectacular villa de diseño contemporáneo con piscina infinita, jardín privado y vistas panorámicas al mar. Ubicada en una de las zonas más exclusivas de Marbella, ofrece lujo y privacidad a partes iguales.' },
  { id: 2, title: 'Apartamento Céntrico con Vistas', location: 'Centro, Madrid', price: 450000, type: 'Apartamento', bedrooms: 2, bathrooms: 2, area: 90, imageUrl: placeholderImageUrl, description: 'Luminoso apartamento en el corazón de Madrid, totalmente reformado con acabados de alta calidad. Dispone de un balcón con vistas despejadas a la ciudad, ideal para disfrutar del ambiente urbano.' },
  { id: 3, title: 'Terreno Edificable en la Costa', location: 'Jávea, Alicante', price: 250000, type: 'Terreno', bedrooms: 0, bathrooms: 0, area: 1000, imageUrl: placeholderImageUrl, description: 'Oportunidad única de adquirir un terreno edificable de 1000m² en una ubicación privilegiada de Jávea. Perfecto para construir la casa de sus sueños con vistas al Mediterráneo.' },
  { id: 4, title: 'Chalet Adosado Familiar', location: 'Pozuelo, Madrid', price: 680000, type: 'Casa', bedrooms: 5, bathrooms: 4, area: 280, imageUrl: placeholderImageUrl, description: 'Amplio chalet adosado en una tranquila urbanización familiar de Pozuelo. Cuenta con jardín privado, piscina comunitaria y excelentes conexiones con el centro de Madrid. Ideal para familias.' },
  { id: 5, title: 'Ático Dúplex con Terraza', location: 'Gràcia, Barcelona', price: 750000, type: 'Apartamento', bedrooms: 3, bathrooms: 2, area: 120, imageUrl: placeholderImageUrl, description: 'Exclusivo ático dúplex en el encantador barrio de Gràcia. Su gran terraza privada es perfecta para disfrutar del clima de Barcelona. Diseño moderno y espacios llenos de luz.' },
  { id: 6, title: 'Casa de Campo para Renovar', location: 'Ronda, Málaga', price: 180000, type: 'Casa', bedrooms: 3, bathrooms: 1, area: 150, imageUrl: placeholderImageUrl, description: 'Auténtica casa de campo andaluza con gran potencial para ser renovada. Rodeada de naturaleza, ofrece un refugio de paz y tranquilidad a pocos minutos de la histórica ciudad de Ronda.' },
];

// COMPONENTES AUXILIARES
// ======================

const NavLink: FC<{ active: boolean; onClick: () => void; children: ReactNode }> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
      active
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    {children}
  </button>
);

const PropertyCard: FC<{ property: Property; onClick: () => void }> = ({ property, onClick }) => (
  <div onClick={onClick} className="bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 cursor-pointer">
    <img src={property.imageUrl} alt={property.title} className="h-48 w-full object-cover" />
    <div className="p-4">
      <p className="text-lg font-bold text-blue-700">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(property.price)}</p>
      <h3 className="text-xl font-semibold text-gray-800 mt-1 truncate">{property.title}</h3>
      <div className="flex items-center text-gray-500 mt-2">
        <MapPin size={16} className="mr-2 flex-shrink-0" />
        <span className="truncate">{property.location}</span>
      </div>
      {property.type !== 'Terreno' && (
        <div className="flex items-center justify-between text-gray-700 mt-4 pt-4 border-t">
          <div className="flex items-center space-x-2">
            <BedDouble size={20} className="text-gray-500" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Bath size={20} className="text-gray-500" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Ruler size={20} className="text-gray-500" />
            <span>{property.area} m²</span>
          </div>
        </div>
      )}
    </div>
  </div>
);

const PropertyDetailView: FC<{ property: Property; onBack: () => void }> = ({ property, onBack }) => (
  <div className="container mx-auto px-4 py-8 md:py-12 animate-fade-in">
    <button onClick={onBack} className="flex items-center text-blue-600 hover:text-blue-800 font-semibold mb-6">
      <ArrowLeft size={20} className="mr-2" />
      Volver al listado
    </button>
    <div className="bg-white rounded-lg shadow-xl overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <img src={property.imageUrl} alt={property.title} className="h-64 lg:h-full w-full object-cover" />
        </div>
        <div className="lg:col-span-2 p-6 md:p-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">{property.title}</h1>
          <div className="flex items-center text-gray-500 mt-2 mb-4">
            <MapPin size={18} className="mr-2 flex-shrink-0" />
            <span>{property.location}</span>
          </div>
          <p className="text-4xl font-bold text-blue-700 mb-6">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(property.price)}</p>
          
          <div className="grid grid-cols-3 gap-4 text-center my-6 py-4 border-t border-b">
            {property.type !== 'Terreno' ? (
              <>
                <div>
                  <BedDouble className="mx-auto text-gray-500 mb-1" size={24} />
                  <p className="text-sm text-gray-600">Habitaciones</p>
                  <p className="font-bold text-lg">{property.bedrooms}</p>
                </div>
                <div>
                  <Bath className="mx-auto text-gray-500 mb-1" size={24} />
                  <p className="text-sm text-gray-600">Baños</p>
                  <p className="font-bold text-lg">{property.bathrooms}</p>
                </div>
              </>
            ) : <div className="col-span-2"></div>}
            <div>
              <Ruler className="mx-auto text-gray-500 mb-1" size={24} />
              <p className="text-sm text-gray-600">Superficie</p>
              <p className="font-bold text-lg">{property.area} m²</p>
            </div>
          </div>

          <h3 className="text-xl font-semibold text-gray-800 mb-2">Descripción</h3>
          <p className="text-gray-600 leading-relaxed">{property.description}</p>
        </div>
      </div>
    </div>
  </div>
);

// SECCIONES PRINCIPALES
// ======================

const HeroSection: FC<{ onSearch: () => void }> = ({ onSearch }) => (
  <div className="relative bg-gray-800 text-white py-20 md:py-32">
    <div className="absolute inset-0 bg-black opacity-50"></div>
    <div className="container mx-auto px-4 relative z-10 text-center">
      <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">Encuentra tu Hogar Ideal</h1>
      <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-3xl mx-auto">La propiedad de tus sueños está a solo un clic de distancia. Explora nuestro catálogo exclusivo.</p>
      <button 
        onClick={onSearch}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300 transform hover:scale-105"
      >
        Buscar Propiedades
      </button>
    </div>
  </div>
);

const PropertiesSection: FC<{ selectedProperty: Property | null; onSelectProperty: (property: Property | null) => void; }> = ({ selectedProperty, onSelectProperty }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType | 'Todos'>('Todos');
  const [priceRange, setPriceRange] = useState(2000000);

  const filteredProperties = useMemo(() => {
    return mockProperties.filter(p => {
      const searchTermMatch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.location.toLowerCase().includes(searchTerm.toLowerCase());
      const typeMatch = propertyType === 'Todos' || p.type === propertyType;
      const priceMatch = p.price <= priceRange;
      return searchTermMatch && typeMatch && priceMatch;
    });
  }, [searchTerm, propertyType, priceRange]);

  if (selectedProperty) {
    return <PropertyDetailView property={selectedProperty} onBack={() => onSelectProperty(null)} />;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filtros */}
        <aside className="lg:col-span-1 bg-gray-50 p-6 rounded-lg h-fit lg:sticky top-24">
          <h3 className="text-2xl font-bold mb-6 text-gray-800">Filtros</h3>
          
          <div className="mb-6">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">Buscar por palabra clave</label>
            <div className="relative">
              <input 
                type="text" 
                id="search"
                placeholder="Ej: 'ático', 'Madrid'..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">Tipo de Propiedad</label>
            <div className="relative">
              <select 
                id="type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType | 'Todos')}
                className="w-full appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Todos">Todos</option>
                <option value="Casa">Casa</option>
                <option value="Apartamento">Apartamento</option>
                <option value="Terreno">Terreno</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">Precio Máximo</label>
            <input 
              type="range" 
              id="price"
              min="100000"
              max="2000000"
              step="50000"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-center mt-2 font-semibold text-blue-600">
              {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(priceRange)}
            </div>
          </div>
        </aside>

        {/* Listado de Propiedades */}
        <main className="lg:col-span-3">
          <p className="text-gray-600 mb-4">Mostrando <span className="font-bold text-gray-800">{filteredProperties.length}</span> de <span className="font-bold text-gray-800">{mockProperties.length}</span> propiedades.</p>
          {filteredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
              {filteredProperties.map(prop => <PropertyCard key={prop.id} property={prop} onClick={() => onSelectProperty(prop)} />)}
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-700">No se encontraron propiedades</h3>
              <p className="text-gray-500 mt-2">Intenta ajustar los filtros de búsqueda.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const AboutSection: FC = () => (
  <div className="bg-white py-12 md:py-16">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">Sobre InmoFuturo</h2>
        <p className="text-lg text-gray-600 mb-6 text-center">En InmoFuturo, convertimos tus sueños inmobiliarios en realidad. Con más de 20 años de experiencia en el sector, nuestro equipo de expertos se dedica a ofrecer un servicio personalizado y de confianza para ayudarte a encontrar la propiedad perfecta, ya sea para vivir, invertir o vacacionar.</p>
        <div className="grid md:grid-cols-2 gap-8 mt-12">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-2xl font-semibold text-blue-700 mb-3">Nuestra Misión</h3>
            <p className="text-gray-600">Facilitar el proceso de compra, venta y alquiler de propiedades, garantizando transparencia, profesionalidad y la máxima satisfacción de nuestros clientes a través de un asesoramiento integral y tecnología de vanguardia.</p>
          </div>
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-2xl font-semibold text-blue-700 mb-3">Nuestra Visión</h3>
            <p className="text-gray-600">Ser la agencia inmobiliaria líder y de mayor confianza en el mercado nacional, reconocida por nuestra innovación, ética y por crear relaciones duraderas con nuestros clientes basadas en el éxito compartido.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ContactSection: FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: '', email: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="bg-gray-50 py-12 md:py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">Contacto</h2>
        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div className="bg-white p-8 rounded-lg shadow-md">
            <h3 className="text-2xl font-semibold mb-6">Envíanos un mensaje</h3>
            {submitted ? (
              <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md" role="alert">
                <p className="font-bold">¡Gracias!</p>
                <p>Tu mensaje ha sido enviado. Nos pondremos en contacto contigo pronto.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nombre</label>
                  <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">Mensaje</label>
                  <textarea name="message" id="message" rows={4} required value={formData.message} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>
                <div>
                  <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">Enviar Mensaje</button>
                </div>
              </form>
            )}
          </div>
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold">Información de Contacto</h3>
            <div className="flex items-start space-x-4">
              <MapPin className="text-blue-600 mt-1 flex-shrink-0" size={24} />
              <div>
                <h4 className="font-semibold text-lg">Nuestra Oficina</h4>
                <p className="text-gray-600">Calle Ficticia 123, 28080 Madrid, España</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Phone className="text-blue-600 mt-1 flex-shrink-0" size={24} />
              <div>
                <h4 className="font-semibold text-lg">Teléfono</h4>
                <p className="text-gray-600">+34 912 345 678</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Mail className="text-blue-600 mt-1 flex-shrink-0" size={24} />
              <div>
                <h4 className="font-semibold text-lg">Email</h4>
                <p className="text-gray-600">contacto@inmofuturo.es</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// COMPONENTE PRINCIPAL
// ====================

type Section = 'Inicio' | 'Propiedades' | 'Nosotros' | 'Contacto';

const RealEstatePage: NextPage = () => {
  const [activeSection, setActiveSection] = useState<Section>('Inicio');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  useEffect(() => {
    // Reset property view when navigating away from the properties section
    if (activeSection !== 'Propiedades') {
      setSelectedProperty(null);
    }
  }, [activeSection]);

  const renderSection = () => {
    switch (activeSection) {
      case 'Inicio':
        return <HeroSection onSearch={() => setActiveSection('Propiedades')} />;
      case 'Propiedades':
        return <PropertiesSection selectedProperty={selectedProperty} onSelectProperty={setSelectedProperty} />;
      case 'Nosotros':
        return <AboutSection />;
      case 'Contacto':
        return <ContactSection />;
      default:
        return <HeroSection onSearch={() => setActiveSection('Propiedades')} />;
    }
  };

  return (
    <>
      <Head>
        <title>InmoFuturo - Tu Inmobiliaria de Confianza</title>
        <meta name="description" content="Encuentra tu hogar ideal con InmoFuturo. Propiedades en venta y alquiler." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="bg-gray-100 min-h-screen font-sans">
        {/* Header */}
        <header className="bg-white shadow-md sticky top-0 z-50">
          <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Home className="text-blue-600" size={28} />
              <span className="text-xl font-bold text-gray-800">InmoFuturo</span>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <NavLink active={activeSection === 'Inicio'} onClick={() => setActiveSection('Inicio')}>Inicio</NavLink>
              <NavLink active={activeSection === 'Propiedades'} onClick={() => setActiveSection('Propiedades')}>Propiedades</NavLink>
              <NavLink active={activeSection === 'Nosotros'} onClick={() => setActiveSection('Nosotros')}>Nosotros</NavLink>
              <NavLink active={activeSection === 'Contacto'} onClick={() => setActiveSection('Contacto')}>Contacto</NavLink>
            </div>
          </nav>
        </header>

        {/* Contenido Principal */}
        <main>
          {renderSection()}
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white">
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
              <div>
                <h4 className="font-bold text-lg mb-2">InmoFuturo</h4>
                <p className="text-gray-400 text-sm">Tu socio de confianza en el sector inmobiliario.</p>
              </div>
              <div>
                <h4 className="font-bold text-lg mb-2">Enlaces Rápidos</h4>
                <ul className="space-y-1 text-sm">
                  <li><button onClick={() => setActiveSection('Propiedades')} className="text-gray-400 hover:text-white">Buscar Propiedades</button></li>
                  <li><button onClick={() => setActiveSection('Nosotros')} className="text-gray-400 hover:text-white">Sobre Nosotros</button></li>
                  <li><button onClick={() => setActiveSection('Contacto')} className="text-gray-400 hover:text-white">Contacto</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-lg mb-2">Síguenos</h4>
                <div className="flex justify-center md:justify-start space-x-4">
                  <a href="#" className="text-gray-400 hover:text-white"><Facebook size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white"><Twitter size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white"><Instagram size={20} /></a>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-4 border-t border-gray-700 text-center text-sm text-gray-500">
              <p>&copy; {new Date().getFullYear()} InmoFuturo. Todos los derechos reservados.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default RealEstatePage;
