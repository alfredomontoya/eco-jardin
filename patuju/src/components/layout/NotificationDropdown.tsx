import { Bell } from 'lucide-react';

const notifications = [
  { id: 1, title: 'Stock bajo', detail: 'Batido Vainilla: 6 porciones disponibles.' },
  { id: 2, title: 'Pedido pendiente', detail: 'PED-1023 espera confirmación.' },
];

export default function NotificationDropdown() {
  return (
    <details className="dropdown relative">
      <summary
        className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-[#DDDDDD] bg-white text-[#4D4D4D] transition hover:bg-[#f3f3f3]"
        aria-label="Notificaciones"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#7AC143] ring-2 ring-white" />
      </summary>
      <div className="dropdown-panel absolute right-0 top-12 z-40 w-72 rounded-xl border border-[#DDDDDD] bg-white p-2 shadow-lg">
        <p className="px-2 py-1.5 text-xs font-bold uppercase tracking-wide text-[#7a7a7a]">
          Notificaciones
        </p>
        <ul className="space-y-1">
          {notifications.map((item) => (
            <li key={item.id} className="rounded-lg px-2 py-2 hover:bg-[#f7f8f6]">
              <p className="text-sm font-semibold text-[#4D4D4D]">{item.title}</p>
              <p className="text-xs text-[#7a7a7a]">{item.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
