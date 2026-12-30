import Field from '@/components/ui/Field';
import PatujuImage from '@/components/ui/PatujuImage';
import { useAuth } from '@/context/AuthContext';
import { PatujuAssets } from '@/lib/assets';
import { ApiError, firstValidationError, type ValidationErrors } from '@/lib/api';
import { AlertCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';

export default function LoginPage() {
  const { login, sessionExpired } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setErrors({});

    try {
      await login(email.trim(), password);
    } catch (error) {
      if (error instanceof ApiError) {
        setMessage(error.message);
        setErrors(error.errors);
      } else {
        setMessage(
          'No pudimos conectar con el servidor de Club Ojitos. Revisá que esté corriendo y que el origen esté permitido en CORS.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-dvh bg-[#f7f8f6] lg:grid-cols-2">
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3">
            <img
              src={PatujuAssets.logoTransparent}
              alt="Club Ojitos"
              width={44}
              height={44}
              decoding="async"
              fetchPriority="high"
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div>
              <p className="text-sm font-black tracking-[0.2em] text-[#4D4D4D]">CLUB OJITOS</p>
              <p className="text-xs text-[#7a7a7a]">Suplementos nutricionales Herbalife</p>
            </div>
          </div>

          <div className="mt-8">
            <h1 className="text-2xl font-bold text-[#4D4D4D]">Ingresá a tu cuenta</h1>
            <p className="mt-2 text-sm leading-6 text-[#7a7a7a]">
              Usá tu usuario y contraseña para gestionar ventas, clientes y campañas de Club Ojitos.
            </p>
          </div>

          {sessionExpired && !message && (
            <div className="mt-5 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tu sesión expiró. Volvé a iniciar sesión para continuar.</span>
            </div>
          )}

          {message && (
            <div
              className="mt-5 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
            <Field
              label="Correo o usuario"
              htmlFor="login-email"
              required
              error={firstValidationError(errors, 'email')}
            >
              <input
                id="login-email"
                className="field-control"
                type="text"
                inputMode="email"
                autoComplete="username"
                placeholder="tu usuario o correo"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </Field>

            <Field
              label="Contraseña"
              htmlFor="login-password"
              required
              error={firstValidationError(errors, 'password')}
            >
              <input
                id="login-password"
                className="field-control"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </Field>

            <button type="submit" className="btn-primary w-full justify-center" disabled={submitting}>
              {submitting ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#8a8a8a]">
            Tu sesión se mantiene de forma segura mientras trabajás en el panel.
          </p>
        </div>
      </section>

      <section className="relative hidden overflow-hidden bg-[#4D4D4D] lg:block">
        <PatujuImage
          src={PatujuAssets.banner}
          alt="Socia del club con un batido nutricional"
          className="h-full w-full"
          imageClassName="object-cover"
          fit="cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#4D4D4D]/90 via-[#4D4D4D]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
            Club Ojitos · Nutrición Herbalife
          </p>
          <h2 className="mt-3 max-w-lg text-3xl font-bold leading-tight">
            Productos, clientes y campañas en un solo lugar.
          </h2>
        </div>
      </section>
    </main>
  );
}
