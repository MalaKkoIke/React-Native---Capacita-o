export function validarNome(nome: string): string {
  const nomeLimpo = nome.trim();

  if (nomeLimpo === '') {
    return 'Informe seu nome.';
  }

  const formatoPermitido = /^\p{L}[\p{L}\p{M} ]*$/u;

  if (!formatoPermitido.test(nomeLimpo)) {
    return 'Use apenas letras e espaços no nome.';
  }

  return '';
}
export function validarEmail(email: string): string {
  const emailLimpo = email.trim();

  if (emailLimpo === '') {
    return 'Informe seu e-mail.';
  }

  const formatoPermitido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formatoPermitido.test(emailLimpo)) {
    return 'Informe um e-mail no formato nome@dominio.com.';
  }

  const antesDoArroba = emailLimpo.split('@')[0];

  if (
    antesDoArroba.startsWith('.') ||
    antesDoArroba.endsWith('.') ||
    emailLimpo.includes('..') ||
    emailLimpo.includes('@.') ||
    emailLimpo.endsWith('.')
  ) {
    return 'Confira a posição dos pontos no e-mail.';
  }

  return '';
}
export function validarConfirmacaoSenha(
  senha: string,
  confirmacao: string
): string {
  if (confirmacao === '') {
    return 'Confirme sua senha.';
  }

  if (confirmacao !== senha) {
    return 'As senhas não coincidem.';
  }

  return '';
}