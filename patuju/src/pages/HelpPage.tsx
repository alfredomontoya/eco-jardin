import PageHeader from '@/components/ui/PageHeader';
import { CircleHelp, MessageCircle, ShieldCheck } from 'lucide-react';

const faqs = [
  {
    question: '¿Qué es Patujú?',
    answer:
      'Es el panel web operativo del Club de Nutrición Herbalife. Permite consultar ventas, clientes, productos, pedidos y campañas del ecosistema Jardín.',
  },
  {
    question: '¿De dónde vienen los datos que veo?',
    answer:
      'El módulo de Clientes lee y escribe en vivo en Toborochi mediante la API configurada en VITE_API_URL. Los demás módulos todavía usan datos demostrativos tipados.',
  },
  {
    question: '¿Por qué algunas acciones están deshabilitadas?',
    answer:
      'Cada escritura se habilita solo cuando su regla de negocio existe en Toborochi. Así evitamos simulaciones que no respeten inventario, puntos ni permisos.',
  },
  {
    question: '¿El Propietario puede eliminar registros?',
    answer:
      'No. La regla del ecosistema Jardín prohíbe que el Propietario elimine datos bajo cualquier circunstancia. Solo el Administrador podrá hacerlo con auditoría.',
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ayuda"
        description="Preguntas frecuentes y consideraciones del esqueleto Patujú"
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <section className="patuju-card p-5 sm:p-6" aria-labelledby="faq-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <CircleHelp className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="faq-title" className="text-base font-bold text-[#4D4D4D]">
              Preguntas frecuentes
            </h2>
          </div>

          <div className="mt-5 divide-y divide-[#eeeeee]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4 first:pt-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#4D4D4D]">
                  {faq.question}
                  <span
                    className="text-lg text-[#7AC143] transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-[#6f6f6f]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="patuju-card p-5 sm:p-6" aria-labelledby="contact-title">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4D4D4D]/8 text-[#4D4D4D]">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 id="contact-title" className="text-base font-bold text-[#4D4D4D]">
                Contacto
              </h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#6f6f6f]">
              Para soporte operativo, comunicarse con la administración del club.
            </p>
            <a href="mailto:club@ecojardin.bo" className="btn-primary mt-5 w-full">
              Escribir al club
            </a>
          </section>

          <section className="patuju-card p-5 sm:p-6" aria-labelledby="rules-title">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 id="rules-title" className="text-base font-bold text-[#4D4D4D]">
                Reglas del ecosistema
              </h2>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-[#6f6f6f]">
              <li>· 1 Bs de compra = 1 punto.</li>
              <li>· Las operaciones críticas se ejecutan en transacciones.</li>
              <li>· Las imágenes actuales son placeholders de desarrollo.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
