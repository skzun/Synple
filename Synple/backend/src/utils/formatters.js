// Padroniza dados de contato/documento recebidos pela API.
function normalizePhone(value) {
  if (value === undefined || value === null) return { value: null };
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return { value: null };
  if (digits.length < 10 || digits.length > 11) return { error: 'O telefone deve conter DDD e 8 ou 9 dígitos (ex.: (11) 99999-9999).' };
  const split = digits.length === 11 ? 7 : 6;
  return { value: `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}` };
}

function normalizeCNPJ(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length === 14 ? { value: digits } : { error: 'Informe um CNPJ com 14 dígitos.' };
}

module.exports = { normalizeCNPJ, normalizePhone };
