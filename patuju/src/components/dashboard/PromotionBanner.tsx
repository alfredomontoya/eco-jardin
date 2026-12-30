import PatujuImage from '@/components/ui/PatujuImage';
import { usePointsCampaign } from '@/hooks/usePoints';
import { PatujuAssets } from '@/lib/assets';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PromotionBanner() {
  const { campaign } = usePointsCampaign();
  const pointsActive = campaign.data?.isGeneratingPoints ?? false;

  return (
    <section
      className="patuju-card relative overflow-hidden bg-[#4D4D4D] text-white"
      aria-labelledby="promotion-title"
    >
      <div className="grid min-h-[200px] gap-0 md:grid-cols-[1fr_180px]">
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-7">
          <p className="inline-flex w-fit rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#c9eda6]">
            {pointsActive ? 'Promoción activa' : 'Puntos dados de baja'}
          </p>
          <h2 id="promotion-title" className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
            {campaign.data?.hasCampaign ? campaign.data.name : 'Acumulá puntos con cada compra'}
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">
            {pointsActive
              ? 'Registrá tu cliente en cada compra y acumulá puntos para el sorteo de fin de campaña.'
              : 'Las compras no acumulan puntos en este momento. Los saldos y el historial de los socios se conservan.'}
          </p>
          <Link
            to="/promociones"
            className="btn-primary mt-5 w-fit border-white/20 bg-white text-[#4D4D4D] hover:bg-[#f3f3f3]"
          >
            Ver promoción
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <PatujuImage
          src={PatujuAssets.promotion}
          alt="Promoción de suplementos nutricionales Herbalife"
          className="h-full min-h-[180px] w-full"
          imageClassName="object-cover"
          fallbackLabel="Promoción"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4D4D4D] via-[#4D4D4D]/60 to-transparent md:via-[#4D4D4D]/20" />
      </div>
    </section>
  );
}
