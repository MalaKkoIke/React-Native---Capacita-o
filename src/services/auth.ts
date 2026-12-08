import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';

export function criarConta(email: string, senha: string) {
  return createUserWithEmailAndPassword(getAuth(), email, senha);
}
export function entrarConta(email: string, senha: string) {
  return signInWithEmailAndPassword(getAuth(), email, senha);
}