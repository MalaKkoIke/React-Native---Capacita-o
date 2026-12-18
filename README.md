# H Finanças

Aplicativo de finanças pessoais desenvolvido durante a capacitação em React Native da **Unect**. Permite registrar receitas e despesas, acompanhar o saldo do mês e consultar o histórico de movimentações da conta conectada.

O projeto utiliza React Native com TypeScript, Firebase Authentication para autenticação e Cloud Firestore para armazenamento das movimentações.

## Conteúdo

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Configuração do Firebase](#configuração-do-firebase)
- [Como usar](#como-usar)
- [Regras de funcionamento](#regras-de-funcionamento)
- [Organização e fluxo](#organização-e-fluxo)
- [Testes e verificações](#testes-e-verificações)
- [Solução de problemas](#solução-de-problemas)
- [Escopo atual](#escopo-atual)
- [Autoria](#autoria)

## Funcionalidades

- Cadastro com nome, e-mail, senha e confirmação de senha.
- Login e encerramento da sessão com Firebase Authentication.
- Recuperação de senha por e-mail, com formulário próprio e link de redefinição do Firebase.
- Seleção automática entre as telas de autenticação e a área logada conforme a sessão.
- Nome de exibição salvo no perfil da conta e utilizado na saudação, quando disponível.
- Dashboard com mês atual, receitas, despesas e saldo mensal.
- Cadastro de receitas e despesas por formulário em modal.
- Validação de descrição, valor, tipo e data.
- Histórico completo com filtros de receitas e despesas.
- Movimentações apresentadas da data mais recente para a mais antiga.
- Remoção de movimentações mediante confirmação.
- Leitura, adição e exclusão integradas ao Cloud Firestore por identificador do usuário.
- Uma escuta compartilhada do Firestore para atualizar as duas abas.
- Indicação de carregamento, tratamento de falhas e nova tentativa na leitura.
- Bloqueio de envios repetidos durante autenticação e salvamento, e de exclusões simultâneas.
- Campos do modal preservados quando o salvamento falha.

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| React Native 0.88.1 e React 19.3 | Interface e componentes do aplicativo |
| TypeScript | Tipagem das telas, rotas, contextos e movimentações |
| React Navigation | Navegação por Stack e Bottom Tabs |
| React Native Firebase 27.2 | Integração nativa com Authentication e Firestore |
| Context API e Hooks | Compartilhamento de sessão e movimentações, estados e efeitos |
| FlatList | Exibição e rolagem das movimentações |
| Jest e React Test Renderer | Testes automatizados |
| StyleSheet e Safe Area Context | Estilos e adaptação às áreas seguras da tela |

As versões declaradas estão em [package.json](package.json); o arquivo `package-lock.json` registra as versões resolvidas.

## Como executar

### Pré-requisitos

- Node.js **22.11 ou superior**, conforme `package.json`, e npm.
- JDK 17, utilizado na verificação local do Android.
- Android Studio com Android SDK, ferramentas de compilação e um emulador, ou um aparelho Android com depuração USB.
- SDK Platform 37, Build Tools 37.0.0 e NDK 27.1.12297006, conforme [android/build.gradle](android/build.gradle).
- `ANDROID_HOME` e acesso às ferramentas do SDK configurados no ambiente.
- Projeto Firebase com Authentication e Cloud Firestore configurados conforme a seção seguinte.

O foco de execução e verificação desta entrega é **Android**. A pasta iOS faz parte da estrutura do React Native, mas a configuração e a execução no iOS não foram validadas nesta entrega.

### 1. Obter o projeto e instalar as dependências

```sh
git clone https://github.com/MalaKkoIke/React-Native---Capacita-o.git
cd React-Native---Capacita-o
npm ci
```

Utilize a branch ou revisão indicada na entrega. Os comandos devem ser executados na pasta que contém `package.json`.

### 2. Configurar o Firebase

Siga a seção [Configuração do Firebase](#configuração-do-firebase) antes de iniciar o app. Para executar uma cópia independente, utilize seu próprio projeto Firebase e seu próprio arquivo de configuração Android.

### 3. Iniciar o Metro

```sh
npm start
```

Deixe esse terminal aberto. O Metro fornece o código JavaScript ao aplicativo durante o desenvolvimento.

### 4. Abrir o aplicativo no Android

Inicie um emulador no Android Studio ou conecte um aparelho. Em outro terminal, execute:

```sh
npm run android
```

No PowerShell, caso o comando `npm` seja bloqueado pela política de execução, utilize `npm.cmd`, por exemplo `npm.cmd run android`.

Mudanças apenas em JavaScript/TypeScript normalmente são aplicadas ao salvar ou recarregar o app. Instalação de módulos nativos e alterações no Gradle exigem nova compilação Android.

## Configuração do Firebase

### Authentication

1. Crie ou selecione um projeto no [Console do Firebase](https://console.firebase.google.com/).
2. Registre um aplicativo Android com o nome de pacote **`com.mobilelearn`**, definido em `android/app/build.gradle`.
3. Baixe o arquivo `google-services.json` desse aplicativo e coloque-o em **`android/app/google-services.json`**.
4. Em Authentication, habilite e salve o provedor **E-mail/senha**.
5. A recuperação utiliza o e-mail padrão de redefinição do Authentication. O serviço solicita o idioma `pt-BR`; a nova senha é definida na página de ação hospedada pelo Firebase. O recebimento do e-mail e o login com a nova senha devem ser conferidos com uma conta de teste.

Os pacotes do Firebase e o plugin Google Services já estão declarados no projeto. Não é necessário instalar o SDK JavaScript web separadamente para esses fluxos.

### Cloud Firestore

1. Crie um banco Cloud Firestore **Standard**, com o ID **`(default)`**.
2. Escolha a localização adequada ao projeto. O ambiente utilizado no desenvolvimento foi criado em `southamerica-east1`, São Paulo.
3. Configure as regras de acesso antes de usar o aplicativo, conforme a referência abaixo.
4. No console, abra a aba Regras, revise o conteúdo e publique-o no projeto que estiver utilizando.

Referência de regras para isolar as movimentações por usuário:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /usuarios/{usuarioId}/movimentacoes/{movimentacaoId} {
      allow read, write: if request.auth != null
                        && request.auth.uid == usuarioId;
    }
  }
}
```

O aplicativo cria os documentos ao salvar uma movimentação. Não é necessário cadastrar coleções ou exemplos manualmente no console.

### Organização dos registros

```text
usuarios
└── UID da conta autenticada
    └── movimentacoes
        └── ID gerado pelo Firestore
            ├── descricao: "Mercado"
            ├── valor: 150.5
            ├── tipo: "despesa"
            └── data: "2026-12-18"
```

`UID` é o identificador da conta fornecido pelo Authentication. O serviço usa esse identificador para acessar as movimentações e as regras verificam, no servidor, se ele corresponde à conta autenticada. A regra de uma subcoleção não libera automaticamente outros caminhos do banco.

O nome de exibição fica no perfil do Authentication. A senha e a confirmação de senha não são gravadas nos documentos de movimentações. A referência de regras cobre a autorização por usuário; as validações de formato dos campos implementadas no aplicativo não equivalem a validações de esquema nas regras do servidor.

## Como usar

1. Abra o app e toque em **Cadastre-se** para criar uma conta, ou entre com uma conta existente.
2. Na aba **Início**, acompanhe os totais e as movimentações do mês atual.
3. Toque em **Adicionar movimentação**, escolha Receita ou Despesa e informe valor, descrição e data.
4. Toque em Salvar e aguarde a resposta do banco. Se ocorrer uma falha, os campos continuam preenchidos para nova tentativa.
5. Na aba **Movimentações**, consulte o histórico completo e alterne entre Todos, Receitas e Despesas.
6. Para excluir um lançamento, toque em Remover e confirme a operação.
7. Para encerrar a sessão, utilize **Sair** na tela Início.
8. Caso esqueça a senha, toque em **Esqueci minha senha** no Login, informe seu e-mail e solicite o link. Confira a caixa de entrada e o spam; após redefinir a senha pelo link, volte ao aplicativo e entre novamente.

## Regras de funcionamento

| Regra | Comportamento |
| --- | --- |
| Cadastro | Nome com letras e espaços, e-mail válido, senha com pelo menos 8 caracteres, um número e um símbolo, e confirmação igual à senha |
| Login | Campos obrigatórios; credenciais conferidas pelo Firebase Authentication |
| Recuperação de senha | E-mail validado antes da solicitação; confirmação genérica para não informar se existe uma conta com o endereço; falhas de conexão e excesso de tentativas permitem orientação para nova tentativa |
| Sessão | Uma sessão existente pode levar diretamente à Home ao reabrir o aplicativo; sair não apaga a conta |
| Descrição | Obrigatória, com até 120 caracteres |
| Valor | Maior que zero, com até duas casas decimais; exemplos aceitos: `25,50`, `25.50` e `1.250,50` |
| Tipo | Receita ou despesa; o valor é informado positivo e o tipo define sua participação no cálculo |
| Data | Data válida no formato `DD/MM/AAAA`, armazenada como `AAAA-MM-DD` |
| Resumo mensal | Considera o mês e o ano atuais do dispositivo, conforme a data de cada movimentação |
| Saldo | Total de receitas do mês menos total de despesas do mês |
| Histórico | Inclui todos os meses; pode ser filtrado por tipo |
| Ordenação | Data decrescente; não há uma ordem secundária definida para lançamentos do mesmo dia |
| Remoção | Exige confirmação e atualiza a lista compartilhada quando a alteração chega pela escuta do banco |

Uma movimentação de outro mês aparece no histórico, mas não altera os cartões do mês atual. Não há seletor de mês no dashboard nesta versão.

## Organização e fluxo

```text
App.tsx
└── AuthProvider: acompanha e compartilha a sessão
    └── NavigationContainer
        └── Routes: espera a inicialização e escolhe o fluxo
            ├── Sem usuário → AuthRoutes (Stack)
            │   ├── LoginScreen
            │   ├── RegisterScreen
            │   └── ForgotPasswordScreen
            └── Com usuário → AppRoutes (Stack)
                └── MovimentacoesProvider: uma escuta por conta
                    └── AppTabs (Bottom Tabs)
                        ├── Início → HomeScreen
                        └── Movimentações → TransactionsScreen
```

O `AuthProvider` guarda o estado de autenticação; o Context permite que Routes e telas leiam o mesmo usuário. As operações de criar conta, entrar e sair ficam em `src/services/auth.ts`.

O `MovimentacoesProvider` compartilha registros e estados de carregamento entre as abas. O modal valida os campos e solicita o salvamento; `src/services/transactions.ts` realiza as operações no Firestore. A escuta atualiza o estado compartilhado, e as telas recalculam suas listas e totais. Ao desmontar o Provider, a escuta é cancelada; a chave baseada no UID cria um Provider novo ao mudar de conta.

```text
src/
├── assets/
│   ├── contexts/   # Sessão e movimentações compartilhadas
│   ├── images/     # Identidade visual
│   └── utils/      # Tipos, validações e formatação
├── components/    # Campos, modal, itens e estados da lista
├── routes/        # Escolha de fluxo, Stack e Tabs
├── screens/       # Login, Cadastro, Início e Movimentações
├── services/      # Operações de Authentication e Firestore
└── styles/        # Estilos das telas e componentes
__tests__/         # Testes automatizados
```

## Testes e verificações

```sh
# Executar todos os testes
npm test -- --runInBand

# Conferir a tipagem
npx tsc --noEmit
```

A suíte atual possui **58 testes em 8 arquivos**. Ela verifica validações de movimentações, espera e falha no modal, prevenção de envios repetidos, chamadas do serviço por usuário, compartilhamento e cancelamento de escutas, carregamento da autenticação, seleção do fluxo pela sessão e recuperação de senha com confirmação genérica e tratamento de falhas.

As chamadas ao Firebase são simuladas nos testes automatizados. Esses testes não comprovam a configuração do banco remoto nem substituem a conferência das regras publicadas.

Na preparação desta entrega, a suíte e a tipagem passaram, a compilação Android de desenvolvimento foi concluída e a Home abriu no emulador Pixel 4 com Android 11. A persistência, a exclusão e o isolamento entre duas contas no banco real ainda dependem de verificação manual.

O comando `npm run lint` está disponível para análise de estilo do código; sua aprovação não está incluída nas verificações acima.

## Solução de problemas

| Sintoma | O que conferir |
| --- | --- |
| Aplicativo não encontra o servidor de desenvolvimento | Metro aberto, dispositivo conectado e porta 8081 disponível; em conexão USB pode ser necessário `adb reverse tcp:8081 tcp:8081` |
| Android não encontra o arquivo de configuração | Arquivo exatamente em `android/app/google-services.json`, pertencente ao pacote `com.mobilelearn` |
| Cadastro ou login recusado | Provedor E-mail/senha habilitado, conexão disponível e dados válidos |
| Erro de permissão ao ler ou salvar | Sessão autenticada, projeto do arquivo de configuração e regras publicadas para `usuarios/{usuarioId}/movimentacoes/{movimentacaoId}` |
| Lançamento salvo não aparece no dashboard | Confira a data: Início mostra apenas o mês atual; consulte também a aba Movimentações |
| Alteração nativa não aparece após recarregar | Recompile com `npm run android`; recarregar JavaScript não incorpora módulos nativos |
| Erro de compatibilidade Kotlin após atualizar dependências | Confira a versão 2.4.21 declarada no Gradle e mantenha as dependências do lockfile ao reproduzir esta revisão |

## Escopo atual

Esta versão contempla autenticação, dashboard mensal, histórico, cadastro e exclusão de movimentações com integração ao Firestore. Não inclui edição de lançamentos, categorias, gráficos, exportação ou seleção de outros meses no dashboard.

A lista é consultada por conta e filtrada no aplicativo, sem paginação do histórico nesta versão. Os valores são armazenados como números em reais. A execução sem conexão e a distribuição de uma versão de produção assinada não foram validadas nesta entrega; a execução documentada é a de desenvolvimento no Android.

## Autoria

Desenvolvido por **Henrique Furlan**, durante a capacitação em React Native da **Unect**.

- GitHub: [MalaKkoIke](https://github.com/MalaKkoIke)
- Repositório: [React-Native---Capacita-o](https://github.com/MalaKkoIke/React-Native---Capacita-o)

Para relatar um problema, descreva os passos para reproduzir, o resultado esperado e a mensagem apresentada, sem incluir senhas ou credenciais privadas.
