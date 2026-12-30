import PatujuImage from '@/components/ui/PatujuImage';
import { PatujuAssets } from '@/lib/assets';
import { Link } from 'react-router-dom';

export default function DashboardBanner() {
  return (
    <section
      className="patuju-card relative overflow-hidden"
      aria-labelledby="banner-title"
    >
      <div className="grid min-h-[220px] gap-0 md:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-8">
          <p className="inline-flex w-fit items-center rounded-full bg-[#7AC143]/12 px-3 py-1 text-xs font-semibold tracking-wide text-[#4f8f1f] ring-1 ring-[#7AC143]/20">
            Club Ojitos · Herbalife
          </p>
          <h2 id="banner-title" className="mt-4 max-w-xl text-3xl font-bold leading-tight text-[#4D4D4D] sm:text-4xl">
            Suplementos nutricionales para una vida mejor.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-[#6f6f6f] sm:text-base">
            En Club Ojitos acompañamos a nuestra comunidad con productos Herbalife, orientación
            personalizada y hábitos sostenibles.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/productos" className="btn-primary">
              Ver productos
            </Link>
            <Link to="/clientes" className="btn-secondary">
              Ver clientes
            </Link>
          </div>
        </div>
        <div className="relative min-h-[220px]">
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-white via-white/30 to-transparent md:via-white/10" />
          <PatujuImage
            src={PatujuAssets.banner}
            alt="Persona con productos Herbalife en el club nutricional"
            className="h-full min-h-[220px] w-full"
            imageClassName="object-cover object-center"
            fallbackLabel="Banner Club Ojitos"
          />
        </div>
      </div>
    </section>
  );
}
