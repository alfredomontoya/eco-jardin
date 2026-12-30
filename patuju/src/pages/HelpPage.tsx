import PageHeader from '@/components/ui/PageHeader';
import { CircleHelp, Info, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    question: '¿Qué es Club Ojitos?',
    answer:
      'Es un club local de venta de suplementos nutricionales Herbalife. Desde este panel se gestionan ventas, clientes, inventario, pedidos y campañas de puntos.',
  },
  {
    question: '¿De dónde vienen los datos que veo?',
    answer:
      'Todos los módulos leen y escriben en vivo en el servidor del club mediante la API configurada en el entorno, con permisos definidos por tu rol.',
  },
  {
    question: '¿Por qué algunas acciones están deshabilitadas?',
    answer:
      'Cada acción se habilita solo cuando tu rol tiene permiso y la regla de negocio existe en el servidor. Así se protegen el inventario, los puntos y la auditoría.',
  },
  {
    question: '¿El Propietario puede eliminar registros?',
    answer:
      'No. La regla del club prohíbe que el Propietario elimine datos bajo cualquier circunstancia. Solo el Administrador puede dar de baja registros con auditoría.',
  },
  {
    question: '¿Se pierden los puntos al iniciar una nueva promoción?',
    answer:
      'No. El saldo acumulado y el historial se conservan. En la ficha de cada socio podés filtrar el historial por campaña para consultar los puntos de promociones anteriores.',
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ayuda"
        description="Preguntas frecuentes y reglas de Club Ojitos"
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
          <section className="patuju-card p-5 sm:p-6" aria-labelledby="about-link-title">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4D4D4D]/8 text-[#4D4D4D]">
                <Info className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 id="about-link-title" className="text-base font-bold text-[#4D4D4D]">
                Sobre el club
              </h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#6f6f6f]">
              Conocé nuestra misión, visión y el grupo de implementación de Club Ojitos.
            </p>
            <Link to="/acerca-de" className="btn-primary mt-5 w-full">
              Acerca de Club Ojitos
            </Link>
          </section>

          <section className="patuju-card p-5 sm:p-6" aria-labelledby="rules-title">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 id="rules-title" className="text-base font-bold text-[#4D4D4D]">
                Reglas del club
              </h2>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-[#6f6f6f]">
              <li>· 1 Bs de compra = 1 punto (según el multiplicador del producto).</li>
              <li>· Las operaciones críticas se ejecutan en transacciones.</li>
              <li>· Los saldos e historial de puntos se conservan entre campañas.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
