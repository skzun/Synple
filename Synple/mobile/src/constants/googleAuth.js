// Client IDs OAuth públicos do projeto Synple no Google Cloud.
// Client IDs não são segredos (ficam embutidos em qualquer app que use Google
// Sign-In), por isso podem ficar no repositório. Eles permitem que um clone do
// projeto use o login com Google sem criar um mobile/.env. Para usar outro
// projeto do Google Cloud, defina as variáveis EXPO_PUBLIC_GOOGLE_* no .env.
// Nunca coloque um Client Secret aqui.
export const DEFAULT_GOOGLE_CLIENT_IDS = {
  // No Android o SDK nativo identifica o app pelo pacote + SHA-1 da assinatura;
  // este ID só é usado como referência pelo fluxo web do expo-auth-session.
  androidClientId: '236318220270-p0rldicofqkt8ihqgjeaejhrgbnabs7a.apps.googleusercontent.com',
  iosClientId: '236318220270-fsjeskbvqq2rbfserqv6j1lh86f6f3k9.apps.googleusercontent.com',
  // Cliente do tipo "Aplicativo da Web": é a audiência do ID token validado pelo backend.
  webClientId: '236318220270-3qsgt97trbmq4f3p2hk1fa8a12tgd5om.apps.googleusercontent.com',
};

export function isValidGoogleClientId(clientId) {
  return typeof clientId === 'string'
    && /^[\w-]+\.apps\.googleusercontent\.com$/.test(clientId)
    && !/seu-client|placeholder|your-client/i.test(clientId);
}

// Usa o valor do .env quando ele é um Client ID válido; caso contrário, o padrão do projeto.
export function resolveGoogleClientIds(fromEnv = {}) {
  const resolved = {};
  for (const key of Object.keys(DEFAULT_GOOGLE_CLIENT_IDS)) {
    const value = typeof fromEnv[key] === 'string' ? fromEnv[key].trim() : fromEnv[key];
    resolved[key] = isValidGoogleClientId(value) ? value : DEFAULT_GOOGLE_CLIENT_IDS[key];
  }
  return resolved;
}
