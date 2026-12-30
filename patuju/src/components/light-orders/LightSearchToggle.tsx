import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

/** Botón de búsqueda que despliega el campo al hacer clic y se pliega con Escape o X. */
export default function LightSearchToggle({
  value,
  onChange,
  label = 'Buscar cliente o nombre',
  placeholder = '@nick, nombre completo o nombre libre',
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const collapse = (): void => {
    onChange('');
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div className={cn('light-search', open && 'light-search-open', className)}>
      <button
        ref={buttonRef}
        type="button"
        className={`light-toolbar-button ${open ? 'light-toolbar-button-active' : ''}`}
        aria-label={open ? `Cerrar ${label.toLowerCase()}` : label}
        aria-expanded={open}
        aria-controls={open ? inputId : undefined}
        title={open ? `Cerrar ${label.toLowerCase()}` : label}
        onClick={() => (open ? collapse() : setOpen(true))}
      >
        {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
      </button>
      {open && (
        <div id={inputId} className="light-search-field">
          <label className="visually-hidden" htmlFor={`${inputId}-input`}>{label}</label>
          <input
            ref={inputRef}
            id={`${inputId}-input`}
            name="q"
            type="search"
            className="field-control light-search-input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                collapse();
              }
            }}
            placeholder={placeholder}
          />
        </div>
      )}
    </div>
  );
}
