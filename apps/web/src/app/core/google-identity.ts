/** Google Identity Services (botón "Continuar con Google"). Se carga solo en la pantalla de login. */
interface GoogleId {
  initialize(cfg: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: 'popup'; auto_select?: boolean }): void;
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void;
  disableAutoSelect(): void;
}
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

let loader: Promise<void> | null = null;

function load(): Promise<void> {
  loader ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loader = null; reject(new Error('No se pudo cargar Google')); };
    document.head.appendChild(s);
  });
  return loader;
}

export async function renderGoogleButton(el: HTMLElement, clientId: string, onCredential: (credential: string) => void) {
  await load();
  const id = window.google!.accounts.id;
  id.initialize({ client_id: clientId, callback: (r) => onCredential(r.credential), ux_mode: 'popup' });
  id.renderButton(el, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', locale: 'es', width: Math.min(el.clientWidth || 360, 400) });
}

/** Evita que Google vuelva a entrar solo con la misma cuenta después de cerrar sesión. */
export function googleSignOut() {
  window.google?.accounts.id.disableAutoSelect();
}
