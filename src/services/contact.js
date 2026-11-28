/*
 * Envio do formulário de contato.
 *
 * Defina VITE_CONTACT_ENDPOINT num arquivo .env para enviar de verdade, por
 * exemplo um formulário do Formspree:
 *   VITE_CONTACT_ENDPOINT=https://formspree.io/f/xxxxxxx
 * O endpoint recebe um POST JSON com os campos do formulário.
 *
 * Sem endpoint configurado o envio é SIMULADO (nada sai do navegador) — útil
 * para validar o layout, mas não deve ir para produção assim.
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;

export const isContactConfigured = Boolean(ENDPOINT);

export async function submitContact(data) {
  if (!ENDPOINT) {
    console.warn('[contato] VITE_CONTACT_ENDPOINT não configurado — envio simulado.', data);
    await new Promise((resolve) => setTimeout(resolve, 900));
    return;
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Falha no envio (${response.status})`);
  }
}
