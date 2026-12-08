function validarParceiro(corpo) {
  const erros = [];
  const { nome, email, cep, complemento } = corpo ?? {};

  if (typeof nome !== 'string' || nome.trim().length < 3 || nome.length > 100) {
    erros.push({ field: 'nome', message: 'deve ter entre 3 e 100 caracteres' });
  }

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erros.push({ field: 'email', message: 'deve ser um e-mail válido' });
  }

  if (typeof cep !== 'string' || !/^\d{8}$/.test(cep)) {
    erros.push({ field: 'cep', message: 'deve ter exatamente 8 dígitos' });
  }

  if (complemento !== undefined && (typeof complemento !== 'string' || complemento.length > 120)) {
    erros.push({ field: 'complemento', message: 'deve ter até 120 caracteres' });
  }

  return erros;
}

function validarPatchAtivo(corpo) {
  const chaves = Object.keys(corpo ?? {});
  if (chaves.length !== 1 || chaves[0] !== 'ativo' || typeof corpo.ativo !== 'boolean') {
    return [{ field: 'ativo', message: 'o corpo deve conter somente o campo ativo (true ou false)' }];
  }
  return [];
}

module.exports = { validarParceiro, validarPatchAtivo  };