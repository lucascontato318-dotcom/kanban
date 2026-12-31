# Flow · Kanban pessoal

Organize projetos em colunas, acompanhe prazos e alterne entre quadro e lista. Cada quadro pode ter sua própria senha numérica. O aplicativo funciona em HTML, CSS e JavaScript sem compilação.

## Usar no computador

Abra **Configurações** no topo do quadro. O painel reúne tema, cores, animações, sincronização e as opções para exportar e importar backups. Clique na nuvem para consultar a sincronização. Para mudar a cor de uma coluna, clique nos três pontos ao lado do nome dela.

## Usar no celular

Toque no nome de uma etapa ou deslize o quadro para os lados. O botão **Nova tarefa** já abre o formulário na etapa visível.

Para mover um cartão, segure-o até ele se levantar. Leve-o até a borda direita ou esquerda e mantenha o dedo ali para percorrer as colunas. Quando o nome da etapa desejada aparecer no cartão, solte. Você também pode abrir a tarefa e mudar o campo **Status** pelo formulário.

No celular, toque nos três pontos ao lado das etapas para editar a coluna visível. Na engrenagem do topo, em **Configurações → Cor do app**, escolha azul, rosa, roxo, verde ou vermelho. A escolha vale para os temas claro e escuro.

## Temporizador de foco

No rodapé do menu lateral, escolha **Foco** (25 minutos) ou **Pausa** (5 minutos). O botão de reprodução inicia ou pausa a contagem. A seta circular volta ao início. Trocar de modo também reinicia o tempo.

A aba do navegador mostra o tempo restante. A contagem continua ao recarregar a mesma aba e fica fora dos backups e da sincronização.

## Onde estão meus dados?

Toque na nuvem no topo para abrir a sincronização. **Salvo neste navegador** indica uma cópia local. **Envio pendente** aparece enquanto a alteração aguarda envio. **Salvo no GitHub** indica que o app confirmou a mesma versão dos quadros no repositório privado. Salvar a conexão com o token dispensa digitá-lo de novo nesse navegador. O primeiro envio dos dados ainda exige sua confirmação.

## Publicar no GitHub Pages

Em **Settings → Pages**, selecione **Deploy from a branch**. Escolha a branch `main`, a pasta `/ (root)` e clique em **Save**. O arquivo de entrada é `index.html`.

## Levar os quadros para o site

1. Abra a versão local no navegador que contém as tarefas.
2. Clique em **Exportar backup** e guarde o JSON em local privado.
3. Abra o endereço publicado, clique em **Importar backup** e selecione o JSON. A importação substitui os quadros desse navegador no site.

Os dados ficam no navegador em que você trabalha. Um arquivo local e o site têm armazenamentos separados. Publicar o código não transfere tarefas. Nunca envie backups nem credenciais a este repositório.

## Quadros protegidos

O conteúdo do quadro protegido é criptografado localmente. O nome continua visível. Guarde o PIN em lugar seguro, pois não há recuperação. Mantenha cópias de segurança e lembre que um backup feito antes da proteção pode conter texto legível.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Interface, diálogos e ilustrações vetoriais |
| `assets/css/` | Temas, responsividade e animações |
| `assets/js/` | Quadros, cartões, persistência e proteção |
| `assets/img/` | Paisagem do cabeçalho |

Para testar localmente, abra `index.html` num navegador atualizado ou use um servidor estático local.

## Sincronização opcional com o GitHub

O botão **Sincronizar** funciona na página HTTPS publicada em `<usuário>.github.io`. Por padrão, o aplicativo continua local. Para usar um único espaço de trabalho em mais de um dispositivo, siga estes passos.

1. Mantenha um repositório **privado** chamado `kanban-dados` na mesma conta que publica o site. Ele precisa de um `dados.json` na raiz da branch padrão. Para um repositório novo, use `{"format":"flow-v1","data":null}`. Não substitua um arquivo existente.
2. No GitHub, crie um [token de acesso restrito](https://github.com/settings/personal-access-tokens/new) com expiração. Marque **Only select repositories**, selecione apenas `kanban-dados` e escolha **Contents → Read and write**. Nunca coloque o token no código, no backup ou em um commit.
3. No dispositivo que já tem seus quadros, exporte um backup. Na versão publicada, importe esse backup antes do primeiro envio. Clique em **Sincronizar**, informe o token no campo próprio e confirme a versão correta.
4. Em outro dispositivo, conecte e escolha **Usar versão do GitHub**. Ative **Lembrar neste navegador** em cada dispositivo pessoal para reconectar depois de recarregar. Desmarque em dispositivos compartilhados.

**Desconectar** apaga o acesso salvo neste navegador e mantém os quadros locais. O token salvo fica criptografado no IndexedDB com uma chave não exportável guardada no mesmo perfil. Quem puder usar esse perfil ou executar scripts na mesma origem poderá usar a conexão. Em caso de perda do dispositivo, revogue o token no GitHub. Se o token expirar ou for revogado, você precisará configurar outro.

O aplicativo confere atualizações a cada 30 segundos enquanto a aba está visível e envia edições depois de uma breve pausa. Para receber uma versão remota, feche os editores e bloqueie qualquer quadro privado aberto. Se as duas cópias mudarem, faça um backup local antes de escolher qual manter. A escolha vale para o espaço inteiro.

Mantenha o repositório de dados privado. O histórico guarda versões anteriores, com nomes e dados de quadros sem proteção legíveis para quem tem acesso. A sincronização aceita arquivos de até 1 MB. Sem conexão, continue editando localmente e confira a sincronização quando a rede voltar.
