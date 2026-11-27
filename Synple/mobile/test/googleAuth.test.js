const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function loadGoogleAuth() {
  const source = fs.readFileSync(path.join(__dirname, '../src/constants/googleAuth.js'), 'utf8')
    .replace(/export /g, '');
  const context = {};
  vm.runInNewContext(`${source}\nthis.api = { DEFAULT_GOOGLE_CLIENT_IDS, isValidGoogleClientId, resolveGoogleClientIds };`, context);
  return context.api;
}

const { DEFAULT_GOOGLE_CLIENT_IDS, isValidGoogleClientId, resolveGoogleClientIds } = loadGoogleAuth();

test('os Client IDs padrão são válidos e nenhum parece um segredo', () => {
  for (const id of Object.values(DEFAULT_GOOGLE_CLIENT_IDS)) {
    assert.equal(isValidGoogleClientId(id), true, id);
    assert.doesNotMatch(id, /GOCSPX/i);
  }
});

test('sem .env ou com valores de exemplo, usa os IDs padrão do projeto', () => {
  assert.deepEqual({ ...resolveGoogleClientIds({}) }, { ...DEFAULT_GOOGLE_CLIENT_IDS });
  const placeholders = resolveGoogleClientIds({
    androidClientId: 'seu-client-id-android.apps.googleusercontent.com',
    iosClientId: undefined,
    webClientId: '',
  });
  assert.deepEqual({ ...placeholders }, { ...DEFAULT_GOOGLE_CLIENT_IDS });
});

test('um Client ID válido no .env substitui o padrão', () => {
  const custom = '123-abc.apps.googleusercontent.com';
  const resolved = resolveGoogleClientIds({ webClientId: ` ${custom} ` });
  assert.equal(resolved.webClientId, custom);
  assert.equal(resolved.iosClientId, DEFAULT_GOOGLE_CLIENT_IDS.iosClientId);
});
