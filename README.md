# AnatoFono — Plataforma de estudos de Anatomia Humana (Fonoaudiologia)

Aplicação React + Vite para estudar Anatomia Humana a partir dos **roteiros da Profa. Mildred Medeiros**, do **roteiro impresso** e das **lousas** das aulas práticas e das **minhas anotações**, complementados com fontes científicas citadas.

Funciona 100% no seu computador, sem nenhuma API paga. O progresso fica salvo no navegador.

---

## 1. Instalar e executar (VS Code)

Pré-requisito: [Node.js](https://nodejs.org) 18 ou superior.

```powershell
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o site em modo de desenvolvimento (atualiza sozinho ao salvar arquivos) |
| `npm run build` | Gera a versão final na pasta `dist/` |
| `npm run preview` | Mostra a versão final gerada |
| `npm run check-data` | Confere se os JSON estão corretos (questões, imagens, PDFs, diagramas) |

> **Projeto no Google Drive — atenção:**
> - `npm install` direto no Drive pode falhar com `EBADF`. Solução usada: instalar em uma pasta local (`%LOCALAPPDATA%\AnatoFono-deps`) e copiar a pasta `node_modules` para cá com `robocopy`.
> - `npm run dev` funciona no Drive, mas leva ~1 minuto para iniciar.
> - `npm run build` pode falhar ao criar a pasta `dist` no Drive. Gere o build fora dele:
>   `npm run build -- --outDir "$env:LOCALAPPDATA\AnatoFono-dist" --emptyOutDir`
> - O mais rápido de tudo: copiar o projeto para uma pasta local (ex.: `C:\Projetos\SiteAnatomico`) e trabalhar lá.

---

## 2. Onde editar cada coisa

**Os textos acadêmicos NÃO ficam nos componentes React.** Tudo fica em `src/data/`.

| Quero alterar… | Arquivo |
|---|---|
| Texto de um sistema (introdução, estruturas, funções, Fonoaudiologia, resumo, referências…) | `src/data/conteudos/<sistema>.json` |
| Categorias da Biblioteca (título, descrição, ícone, cor, status) | `src/data/sistemas.json` |
| Questões dos simulados | `src/data/questoes.json` |
| Flashcards | `src/data/flashcards.json` |
| Glossário | `src/data/glossario.json` |
| Mapas mentais | `src/data/mapas.json` |
| Imagens reais clicáveis (marcadores sobre os slides: posição x/y em %) | `src/data/atlas.json` |
| Esquemas interativos simplificados | `src/data/diagramas.json` |
| Imagens dos slides (título, descrição, estruturas que aparecem) | `src/data/imagens.json` + arquivos em `public/slides/img/` |
| Lista de slides e fotos de anotações (+ transcrições) | `src/data/materiais.json` |
| Datas de aula no calendário | `src/data/calendario.json` |
| PDFs dos slides | `public/slides/` |
| Fotos do roteiro impresso, lousas, peças e minhas anotações (+ texto em `materiais.json`) | `public/anotacoes/` |
| Cores e fontes | `src/styles/global.css` (variáveis no topo) |
| Itens do menu lateral | `src/components/Sidebar.jsx` (array `MENU`) |
| Ícones disponíveis para os sistemas | `src/components/Icone.jsx` |

### Origem de cada informação

Todo texto de conteúdo é um bloco `{ "f": "...", "t": "..." }`:

- `"slide"` — veio do roteiro/slide da professora
- `"caderno"` — **minhas anotações** (aparece como "Minha anotação")
- `"lousa"` — roteiro impresso ou lousa da aula prática (aparece como "Roteiro")
- `"complemento"` — acrescentado por pesquisa (livro ou artigo listado nas referências)

O site mostra uma etiqueta colorida com essa origem ao lado de cada trecho.

### Estrutura de um conteúdo (`src/data/conteudos/<id>.json`)

```jsonc
{
  "id": "respiratorio",              // igual ao nome do arquivo e ao id em sistemas.json
  "titulo": "...", "subtitulo": "...", "aula": "...", "professora": "...",
  "roteiroPdf": "slides/arquivo.pdf", // caminho dentro de public/
  // as imagens ligadas a este conteúdo ficam em materiais.json (campo "sistemas")
  "introducao": [{ "f": "slide", "t": "texto" }],
  "objetivos": ["..."],
  "conceito": [...], "localizacao": [...],
  "estruturas": [{ "id": "carina", "nome": "Carina", "grupo": "...", "fonte": "slide",
                   "localizacao": "...", "funcao": "...", "caracteristicas": "...",
                   "relacoes": "...", "dica": "minha anotação ou dica do roteiro" }],
  "tabelas": [{ "titulo": "...", "fonte": "slide", "colunas": [...], "linhas": [[...]] }],
  "caracteristicas": [...], "funcoes": [...], "fisiologia": [...], "relacoes": [...],
  "fonoaudiologia": [...], "aplicacoesClinicas": [...], "curiosidades": [...],
  "alertas": [{ "tipo": "atencao | dica | divergencia | info", "titulo": "...", "texto": "..." }],
  "correcoesAnotacoes": [{ "anotacao": "...", "ajuste": "..." }],
  "roteiroPratica": [{ "grupo": "...", "itens": ["..."] }],
  "resumo": ["..."], "memorizar": ["..."], "perguntasRevisao": ["..."],
  "referencias": [{ "tipo": "aula | livro | artigo", "texto": "...", "url": "opcional" }]
}
```

### Questões (`questoes.json`)

`"correta"` é o índice da alternativa certa: 0 = A, 1 = B, 2 = C, 3 = D, 4 = E. `"justificativas"` explica cada alternativa, na mesma ordem.

---

## 3. Adicionar uma aula nova

1. Copie o PDF para `public/slides/` e as fotos para `public/anotacoes/`.
2. Adicione os itens em `src/data/materiais.json`.
3. Crie `src/data/conteudos/<id>.json` (copie `respiratorio.json` como modelo).
4. Em `src/data/sistemas.json`, mude `"status"` desse sistema para `"disponivel"`.
5. (Opcional) adicione questões, flashcards, mapas e diagramas.
6. Rode `npm run check-data` para conferir.

Não é preciso mexer em nenhum componente.

---

## 4. Módulo opcional de IA (não incluído)

O site não depende de IA. Se no futuro você quiser resumir PDFs automaticamente, crie um script em `scripts/` que leia o PDF, chame a IA de sua escolha e **gere um arquivo no mesmo formato** de `src/data/conteudos/<id>.json`. Revise o texto antes de usar e marque como `"complemento"` o que não veio da aula.

---

## 5. Estrutura de pastas

```
public/
  slides/          PDFs dos roteiros (4, 5, 6 e 7)
  anotacoes/       roteiro impresso, lousas, peça e minhas anotações
scripts/
  check-data.mjs   validação dos dados
src/
  components/      Sidebar, Header, Layout, ContentCard, Checklist, Diagrama,
                   MapaMental, Calendario, Flashcard, Lightbox, Ui, Icone
  pages/           Dashboard, Biblioteca, Conteudo, Materiais, AnatomiaVisual,
                   Resumos, MapasMentais, Simulados, Flashcards, Glossario,
                   Favoritos (progresso), Busca, NaoEncontrada
  data/            todos os textos (JSON)
  styles/          global.css, components.css, pages.css
  utils/           storage.js (localStorage), dados.js, search.js, progresso.js
```

---

## 6. Conteúdo atual

| Sistema | Fonte da aula | Status |
|---|---|---|
| Cardiovascular (coração) | Roteiro 4 + roteiro impresso da aula prática | ✅ |
| Respiratório | Roteiro 5 + roteiro impresso de 17/11 | ✅ |
| Digestório | Roteiro 6 + lousa de 24/11 | ✅ |
| Urinário | Roteiro 7 + lousa de 01/12 + minhas anotações (rim) + foto da peça | ✅ |
| Reprodutor (genital masculino) | Roteiro 7 + lousa de 01/12 + minhas anotações | ✅ |
| Demais 10 categorias | aguardando material (Roteiros 1–3 existem na pasta da faculdade mas não foram enviados) | ⏳ |

Pontos em que o material da aula e a literatura divergem estão marcados no site com o alerta roxo **“divergência”** (ex.: absorção de água no intestino, gastrina, valor de filtração renal). Para a prova, siga a professora.

## 7. Referências principais

- MOORE, K. L.; DALLEY, A. F.; AGUR, A. M. R. *Anatomia orientada para a clínica*. 8. ed. Guanabara Koogan, 2019.
- DANGELO, J. G.; FATTINI, C. A. *Anatomia humana sistêmica e segmentar*. 3. ed. Atheneu, 2007.
- TORTORA, G. J.; DERRICKSON, B. *Princípios de anatomia e fisiologia*. 14. ed. Guanabara Koogan, 2016.
- StatPearls (NCBI Bookshelf): Heart, Lungs, Pleurae, Stomach, Liver, Gallbladder, Kidneys, Ureter, Physiology of Swallowing — links em cada página.

As imagens anatômicas interativas são **esquemas didáticos desenhados para o site** (fora de escala), não cópias de atlas.

## 8. Créditos das imagens sem legendas

As ilustrações em `public/atlas-real/` (aba "Imagens sem legendas" da Anatomia visual) são da **Servier Medical Art (Laboratoires Servier)**, obtidas no Wikimedia Commons sob a licença **CC BY-SA 3.0** (https://creativecommons.org/licenses/by-sa/3.0/). O crédito e o link de cada arquivo original estão em `src/data/atlas.json` (campo `credito`) e aparecem embaixo de cada imagem no site. Mantenha esse crédito se publicar o site.

## 9. Publicação no GitHub Pages

O site é publicado automaticamente pelo workflow `.github/workflows/deploy.yml` a cada `git push` na branch `main`.

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions** (só na primeira vez).
2. Depois de editar algo no VS Code:
   ```powershell
   git add .
   git commit -m "Descreva a mudança"
   git push
   ```
3. Em 1–2 minutos o site atualiza em `https://<seu-usuario>.github.io/<nome-do-repositorio>/`. O andamento aparece na aba **Actions** do repositório.
