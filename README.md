# Flow · Kanban pessoal

Organize projetos em colunas, acompanhe prazos e alterne entre quadro e lista. Cada quadro pode ter sua própria senha numérica. O aplicativo funciona em HTML, CSS e JavaScript sem compilação.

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
