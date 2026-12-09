import type { User } from '@react-native-firebase/auth';
import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { AuthRoutes } from './authroutes';
import { AppRoutes } from './approutes';

export function Routes() {
    const [usuario, setUsuario] = useState<User | null>(null);
    const [inicializando, setInicializando] = useState(true);

    useEffect(() => {
        const cancelarEscuta = onAuthStateChanged(getAuth(), (usuarioAtual) => {
        setUsuario(usuarioAtual);
        setInicializando(false);
    });

    return cancelarEscuta;
    }, []);

    if (inicializando) {
        return null;
    }

    return usuario ? <AppRoutes /> : <AuthRoutes />;
}