import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  setLanguageCode,
} from '@react-native-firebase/auth';

export async function criarConta(
  email: string,
  senha: string,
  nome: string
) {
  const resultado = await createUserWithEmailAndPassword(
    getAuth(),
    email,
    senha
  );

  await updateProfile(resultado.user, {
    displayName: nome.trim(),
  });

  return resultado;
}

export function entrarConta(email: string, senha: string) {
  return signInWithEmailAndPassword(getAuth(), email, senha);
}

export function sairConta() {
  return signOut(getAuth());
}
export async function recuperarSenha(email: string): Promise<void> {
  const auth = getAuth();
  await setLanguageCode(auth, 'pt-BR');
  await sendPasswordResetEmail(auth, email.trim());
}
