import PageHeader from '@/components/ui/PageHeader';
import PatujuImage from '@/components/ui/PatujuImage';
import { PatujuAssets } from '@/lib/assets';
import { CLUB_NAME } from '@/lib/whatsapp';
import { Compass, Eye, HeartHandshake, Users } from 'lucide-react';

const teamMembers = [
  { name: 'Sandra Arandia Hinojosa', role: 'Propietaria del local' },
  { name: 'Por completar', role: 'Grupo de implementación' },
  { name: 'Por completar', role: 'Grupo de implementación' },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Acerca de Club Ojitos"
        description="Identidad, propósito y equipo detrás de nuestro club de nutrición"
      />

      <section className="patuju-card relative overflow-hidden" aria-labelledby="about-intro-title">
        <div className="grid min-h-[210px] gap-0 md:grid-cols-[1.1fr_0.9fr]">
          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-8">
            <p className="inline-flex w-fit items-center rounded-full bg-[#7AC143]/12 px-3 py-1 text-xs font-semibold tracking-wide text-[#4f8f1f] ring-1 ring-[#7AC143]/20">
              {CLUB_NAME} · Herbalife
            </p>
            <h2 id="about-intro-title" className="mt-4 text-2xl font-bold leading-tight text-[#4D4D4D] sm:text-3xl">
              Suplementos nutricionales con cercanía y acompañamiento
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#6f6f6f] sm:text-base">
              Somos un club de nutrición Herbalife dedicado a acompañar a nuestros socios con
              productos de calidad, recomendaciones personalizadas y un espacio de confianza para
              construir hábitos saludables.
            </p>
          </div>
          <div className="relative min-h-[200px]">
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-white via-white/30 to-transparent md:via-white/10" />
            <PatujuImage
              src={PatujuAssets.banner}
              alt="Socia de Club Ojitos con productos nutricionales Herbalife"
              className="h-full min-h-[200px] w-full"
              imageClassName="object-cover object-center"
              fallbackLabel="Banner Club Ojitos"
            />
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="patuju-card p-5 sm:p-6" aria-labelledby="mission-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="mission-title" className="text-base font-bold text-[#4D4D4D]">Misión</h2>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#6f6f6f]">
            Acompañar a nuestra comunidad con suplementos nutricionales Herbalife de calidad,
            orientación personalizada y hábitos sostenibles que mejoren su bienestar día a día.
          </p>
        </article>

        <article className="patuju-card p-5 sm:p-6" aria-labelledby="vision-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="vision-title" className="text-base font-bold text-[#4D4D4D]">Visión</h2>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#6f6f6f]">
            Ser el club de nutrición de referencia en nuestra localidad, donde cada socio alcance
            sus metas de salud con cercanía, confianza y resultados.
          </p>
        </article>
      </div>

      <article className="patuju-card p-5 sm:p-6" aria-labelledby="team-title">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4D4D4D]/8 text-[#4D4D4D]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="team-title" className="text-base font-bold text-[#4D4D4D]">
              Grupo de implementación
            </h2>
            <p className="text-xs text-[#7a7a7a]">Borrador editable: completar con los nombres del equipo</p>
          </div>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member) => (
            <li key={`${member.name}-${member.role}`} className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4">
              <p className="text-sm font-semibold text-[#4D4D4D]">{member.name}</p>
              <p className="mt-0.5 text-xs text-[#7a7a7a]">{member.role}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#8a8a8a]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          Textos institucionales propuestos para revisión del equipo de Club Ojitos.
        </p>
      </article>
    </div>
  );
}
