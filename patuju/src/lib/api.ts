import type { ApiResult } from '@/types';

/**
 * Cliente HTTP hacia la API REST versionada de Toborochi.
 *
 * La autenticación SPA usa la cookie de sesión httpOnly de Sanctum, por lo que
 * todas las peticiónes se envían con `credentials: include`. Antes de cada
 * escritura se solicita `/sanctum/csrf-cookie` y se reenvía el token en
 * `X-XSRF-TOKEN`.
 */
const configuredApiUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api').replace(
  /\/$/,
  '',
);

/**
 * Cuando Patujú se abre desde otro equipo de la red, `localhost` apunta a ese
 * equipo y no al servidor de Toborochi. Si la URL configurada usa localhost,
 * reutilizamos el host desde el que se sirve la interfaz: así API y frontend
 * comparten host, condición necesaria para que Sanctum envíe la cookie de sesión.
 */
function resolveApiBaseUrl(value: string): string {
  if (typeof window === 'undefined') return value;

  const frontendHost = window.location.hostname;
  const localHosts = ['localhost', '127.0.0.1', '::1'];

  // Si Patujú se abre desde otro equipo (IP LAN), usar el mismo host para la
  // API. Así la cookie de sesión/XSRF de Sanctum queda en primera parte y el
  // navegador puede leer XSRF-TOKEN para enviarlo en X-XSRF-TOKEN.
  if (localHosts.includes(frontendHost)) return value;

  try {
    const url = new URL(value);
    if (!localHosts.includes(url.hostname)) return value;

    url.hostname = frontendHost;
    return url.toString().replace(/\/$/, '');
  } catch {
    return value;
  }
}

const apiBaseUrl = resolveApiBaseUrl(configuredApiUrl);
const appBaseUrl = apiBaseUrl.replace(/\/api$/, '');

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: ValidationErrors = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isUnauthenticated(): boolean {
    return this.status === 401;
  }
}

function readCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie.split('; ').find((item) => item.startsWith(prefix));

  if (!cookie) return null;

  try {
    return decodeURIComponent(cookie.slice(prefix.length));
  } catch {
    return cookie.slice(prefix.length);
  }
}

async function ensureCsrfCookie(): Promise<void> {
  await fetch(`${appBaseUrl}/sanctum/csrf-cookie`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null;
}

function normalizeErrors(value: unknown): ValidationErrors {
  const record = asRecord(value);
  if (!record) return {};

  return Object.fromEntries(
    Object.entries(record).map(([field, messages]) => [
      field,
      Array.isArray(messages)
        ? messages.filter((message): message is string => typeof message === 'string')
        : typeof messages === 'string'
          ? [messages]
          : [],
    ]),
  );
}

export function firstValidationError(errors: ValidationErrors, field: string): string | undefined {
  return errors[field]?.[0];
}

export function asApiError(error: unknown): ApiError | null {
  return error instanceof ApiError ? error : null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const method = (options.method ?? 'GET').toUpperCase();
  const isWrite = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;

  const doFetch = async (): Promise<Response> => {
    if (isWrite) {
      await ensureCsrfCookie();
      const csrfToken = readCookie('XSRF-TOKEN');
      if (csrfToken) headers.set('X-XSRF-TOKEN', csrfToken);
    }

    return fetch(`${apiBaseUrl}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  };

  try {
    response = await doFetch();
    if (response.status === 419 && isWrite) {
      response = await doFetch();
    }
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        'No pudimos conectar con el servidor de Club Ojitos. Verificá que esté corriendo y que el origen esté permitido en CORS.',
        0,
      );
    }
    throw error;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const body = asRecord(payload);
    const rawMessage = typeof body?.message === 'string' ? body.message : null;
    const defaultMessage =
      response.status === 401
        ? 'Tu sesión expiró. Inicia sesión nuevamente.'
        : response.status === 419
          ? 'Tu sesión o token CSRF expiró. Recarga la página e inicia sesión nuevamente.'
          : `Error ${response.status} al consultar el servidor`;
    const message =
      response.status === 401 && rawMessage?.toLowerCase() === 'unauthenticated.'
        ? defaultMessage
        : response.status === 419 && (rawMessage?.toLowerCase().includes('csrf') || rawMessage?.toLowerCase() === 'page expired.')
          ? defaultMessage
          : (rawMessage ?? defaultMessage);

    const apiError = new ApiError(message, response.status, normalizeErrors(body?.errors));

    const isAuthProbe =
      path.startsWith('/v1/auth/login') ||
      path.startsWith('/v1/auth/me') ||
      path.startsWith('/v1/auth/logout');
    if ((response.status === 401 || response.status === 419) && typeof window !== 'undefined' && !isAuthProbe) {
      window.dispatchEvent(new CustomEvent('patuju:unauthorized', { detail: { status: response.status } }));
    }

    throw apiError;
  }

  const envelope = asRecord(payload);
  if (!envelope || !('data' in envelope)) {
    return { data: payload as T };
  }

  return {
    data: envelope.data as T,
    meta: asRecord(envelope.meta) ?? undefined,
  };
}
