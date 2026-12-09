import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from '@react-native-firebase/auth';

export function criarConta(email: string, senha: string) {
  return createUserWithEmailAndPassword(getAuth(), email, senha);
}
export function entrarConta(email: string, senha: string) {
  return signInWithEmailAndPassword(getAuth(), email, senha);
}
export function sairConta() {
  return signOut(getAuth());
}