import { View, FlatList, Platform, KeyboardAvoidingView, Text, Pressable, Image } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { viewGradient } from '../styles/main-styles';
import { homeStyles } from '../styles/home-styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sairConta } from '../services/auth';
import type { Movimentacao } from '../assets/utils/transaction'
import { useState, useContext, useRef, useMemo } from 'react';
import { useScrollToTop } from '@react-navigation/native';
import { useMovimentacoes } from '../assets/contexts/transactions-context';
import { formatarMoeda } from '../assets/utils/transaction-formatters';
import { TransactionListItem, TransactionSeparator } from '../components/TransactionListItem';
import { TransactionListEmpty } from '../components/TransactionListEmpty';

import { TransactionModal } from '../components/TransactionModal';
import { AuthContext } from '../assets/contexts/auth-context';

export function HomeScreen(){

    const contexto = useContext(AuthContext);

    if (contexto === undefined) {
        throw new Error('HomeScreen precisa estar dentro do AuthProvider.');
    }

    const { usuario } = contexto;

    const {
        movimentacoes,
        carregandoMovimentacoes,
        erroMovimentacoes,
        adicionar,
        removendoId,
    } = useMovimentacoes();
    const dadosIndisponiveis = carregandoMovimentacoes || erroMovimentacoes !== '';
    const [modalVisivel, setModalVisivel] = useState(false);
    const listaRef = useRef<FlatList<Movimentacao>>(null);
    useScrollToTop(listaRef);
    async function salvarMovimentacao(dados: Omit<Movimentacao, 'id'>) {
        await adicionar(dados);
        setModalVisivel(false);
    }

    const hoje = new Date();

    const anoMesAtual =
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;

    const movimentacoesDoMes = useMemo(() => movimentacoes.filter(
        (movimentacao) => movimentacao.data.startsWith(`${anoMesAtual}-`)
    ), [movimentacoes, anoMesAtual]);
    const movimentacoesOrdenadas = useMemo(() => [...movimentacoesDoMes].sort(
        (a, b) => b.data.localeCompare(a.data)
    ), [movimentacoesDoMes]);

    const headerHeight = useHeaderHeight();
    const nomeUsuario = usuario?.displayName;
    const mesAtual = new Date().toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
    });

    const totalReceitas = movimentacoesDoMes
    .filter((movimentacao) => movimentacao.tipo === 'receita')
    .reduce((total, movimentacao) => total + movimentacao.valor, 0);

    const totalDespesas = movimentacoesDoMes
    .filter((movimentacao) => movimentacao.tipo === 'despesa')
    .reduce((total, movimentacao) => total + movimentacao.valor, 0);

    const saldo = totalReceitas - totalDespesas;

    return (
        <View style={viewGradient.container}>
            <SafeAreaView style={homeStyles.areaSegura} edges={['top']}>
                <KeyboardAvoidingView
                    style={homeStyles.container}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={headerHeight}
                >
                    <FlatList
                        ref={listaRef}
                        extraData={removendoId}
                        style={homeStyles.container}
                        contentContainerStyle={homeStyles.conteudo}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        data={movimentacoesOrdenadas}
                        keyExtractor={(item) => item.id}
                        ListHeaderComponent={
                            <View>
                                <View style={homeStyles.cabecalho}>
                                    <View style={homeStyles.marca}>
                                        <Image
                                            source={require('../assets/images/h-financas-mark.png')}
                                            style={homeStyles.logo}
                                            resizeMode="contain"
                                            accessible={false}
                                        />
                                        <Text style={homeStyles.titulo} numberOfLines={1}>
                                            H Finanças
                                        </Text>
                                    </View>
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel="Sair da conta"
                                        onPress={() => sairConta()}
                                        style={({ pressed }) => [
                                            homeStyles.botaoSair,
                                            pressed && homeStyles.pressionado,
                                        ]}
                                    >
                                        <Text style={homeStyles.iconeSair}>↪</Text>
                                        <Text style={homeStyles.textoSair}>Sair</Text>
                                    </Pressable>
                                </View>

                                <View style={homeStyles.saudacao}>
                                    <Text style={homeStyles.nome}>
                                        {nomeUsuario ? `Olá, ${nomeUsuario}` : 'Olá!'}
                                    </Text>
                                    <Text style={homeStyles.mes}>{mesAtual}</Text>
                                </View>

                                <View style={homeStyles.cartaoSaldo}>
                                    <Text style={homeStyles.rotuloSaldo}>Saldo do mês</Text>
                                    <Text
                                        style={homeStyles.valorSaldo}
                                        numberOfLines={1}
                                        adjustsFontSizeToFit
                                        minimumFontScale={0.6}
                                    >
                                        {dadosIndisponiveis ? '—' : formatarMoeda(saldo)}
                                    </Text>
                                    <Text style={homeStyles.atualizacao}>
                                        {carregandoMovimentacoes ? 'Carregando movimentações...' : erroMovimentacoes ? 'Dados indisponíveis' : 'Movimentações do mês atual'}
                                    </Text>
                                </View>

                                <View style={homeStyles.resumos}>
                                    <View style={homeStyles.cartaoResumo}>
                                        <View style={homeStyles.rotuloResumo}>
                                            <Text style={homeStyles.setaReceita}>↑</Text>
                                            <Text style={homeStyles.tituloResumo}>Receitas</Text>
                                        </View>
                                        <Text
                                            style={homeStyles.valorResumo}
                                            numberOfLines={1}
                                            adjustsFontSizeToFit
                                            minimumFontScale={0.6}
                                        >
                                            {dadosIndisponiveis ? '—' : formatarMoeda(totalReceitas)}
                                        </Text>
                                    </View>
                                    <View style={homeStyles.cartaoResumo}>
                                        <View style={homeStyles.rotuloResumo}>
                                            <Text style={homeStyles.setaDespesa}>↓</Text>
                                            <Text style={homeStyles.tituloResumo}>Despesas</Text>
                                        </View>
                                        <Text
                                            style={homeStyles.valorResumo}
                                            numberOfLines={1}
                                            adjustsFontSizeToFit
                                            minimumFontScale={0.6}
                                        >
                                            {dadosIndisponiveis ? '—' : formatarMoeda(totalDespesas)}
                                        </Text>
                                    </View>
                                </View>

                                <Pressable
                                    onPress={() => setModalVisivel(true)}
                                    accessibilityRole="button"
                                    style={({ pressed }) => [
                                        homeStyles.botaoAdicionar,
                                        pressed && homeStyles.pressionado,
                                    ]}
                                >
                                    <Text style={homeStyles.textoAdicionar}>
                                        + Adicionar movimentação
                                    </Text>
                                </Pressable>

                                <Text style={homeStyles.tituloLista}>Últimas movimentações</Text>
                            </View>
                        }
                        renderItem={({ item, index }) => (
                            <TransactionListItem
                                movimentacao={item}
                                primeira={index === 0}
                                ultima={index === movimentacoesOrdenadas.length - 1}
                            />
                        )}
                        ItemSeparatorComponent={TransactionSeparator}
                        ListEmptyComponent={
                            <TransactionListEmpty mensagem="Nenhuma movimentação neste mês." />
                        }
                    />
                </KeyboardAvoidingView>
            </SafeAreaView>
            {modalVisivel && (
                <TransactionModal
                    onFechar={() => setModalVisivel(false)}
                    onSalvar={salvarMovimentacao}
                />
            )}
        </View>
    );
}