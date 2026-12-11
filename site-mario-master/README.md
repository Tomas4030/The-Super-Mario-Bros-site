<h1 align="center">
  Super Mario Bros. O Filme · site de fãs
</h1>

<p align="center">
  <img src=".github/preview.jpg" width="100%" alt="Página inicial do site no computador" />
</p>

<p align="center">
  <img src=".github/preview-mobile.jpg" width="100%" alt="O site no telemóvel: início, menu, compra de bilhetes e wallpapers" />
</p>

## 💻 Projeto

Landing page de fãs (não oficial) do filme **Super Mario Bros. O Filme** (2023). Começou como um tutorial de HTML e CSS e foi concluída com todas as secções, versão para telemóvel e interações em JavaScript, sem bibliotecas nem passo de build.

## ✨ Secções e funcionalidades

- **Início**: vídeo de fundo com botão de pausa e uma versão mais leve para o telemóvel (1,4 MB em vez de 3,7 MB).
- **História**: o filme em cinco capítulos, números de bilheteira animados e ficha técnica.
- **Personagens**: Mario, Luigi, Peach, Bowser, Toad e Donkey Kong, com as vozes originais.
- **Trailer**: o trailer oficial só é carregado do YouTube (modo de privacidade melhorada) quando carregas no play.
- **Wallpapers**: seis cenas para descarregar em versão computador (1920 × 800) e telemóvel (1080 × 2340), com pré-visualização ampliada e navegação pelas setas do teclado.
- **Bilhetes**: simulação de reserva com dia, sessão, número de bilhetes, total e código de reserva. Não emite bilhetes nem processa pagamentos.
- Menu para telemóvel, ligação do menu ativa conforme a secção visível, barra de progresso de leitura e botão para voltar ao topo.

## ♿ Acessibilidade e desempenho

- Ligação "Saltar para o conteúdo", foco visível e janelas `<dialog>` nativas: a tecla Esc fecha e o foco volta ao botão que as abriu.
- Com "reduzir movimento" ativo no sistema, as animações são desligadas. Com "reduzir movimento" ou "poupança de dados", o vídeo de fundo só é descarregado se carregares no play.
- Todo o conteúdo fica visível mesmo sem JavaScript.
- Imagens em WebP com dimensões declaradas e carregamento diferido. O logótipo e a imagem do Mario e do Luigi passaram de cerca de 520 KB para 70 KB cada.

## 🚀 Tecnologias

- HTML semântico
- CSS: variáveis, Flexbox, Grid, `clamp()`, `color-mix()` e `:has()`
- JavaScript sem dependências: `IntersectionObserver`, `<dialog>` e `Intl`

## 📁 Estrutura

```
.
├── site-mario-master/          o site (é esta pasta que se publica)
│   ├── index.html
│   ├── assets/                 imagens, vídeos e wallpapers
│   ├── scripts/main.js         menu, vídeo, trailer, galeria, bilhetes…
│   └── styles/
│       ├── global.css          variáveis, base e componentes; importa os restantes
│       ├── header.css · background.css · main.css
│       └── story.css · cast.css · trailer.css · wallpapers.css · tickets.css · footer.css
└── tools/generate_media.py     gera as imagens otimizadas a partir do vídeo do projeto
```

## ▶️ Correr localmente

Na pasta `site-mario-master`:

```bash
python3 -m http.server 8080
```

Depois abre http://localhost:8080. Também podes abrir o `index.html` diretamente, mas o trailer do YouTube pode não carregar fora de um servidor (http/https).

## 🌐 Publicar

Todos os caminhos são relativos, por isso a pasta pode ser publicada numa subpasta (por exemplo `/mario/`). Sempre que alterares CSS ou JavaScript, aumenta o `?v=` nos links do `index.html` e nos `@import` do `global.css`, para que os browsers não usem versões antigas guardadas em cache.

## 🖼️ Regenerar as imagens

Requer `ffmpeg` e Pillow (`pip install pillow`). Na raiz do repositório:

```bash
python3 tools/generate_media.py
```

## 📔 Conhecimentos abordados

- [x] Uso semântico do HTML
- [x] Carregamento de vídeo no background
- [x] Variáveis do CSS no `:root`
- [x] Animações ao fazer scroll com `IntersectionObserver` (substitui a biblioteca [AOS](https://michalsnik.github.io/aos/))
- [x] Uso do CSS Flexbox e Grid
- [x] Efeitos com a propriedade `transform` do CSS

## 📝 Trabalho de casa

- [x] Criar responsividade
- [x] Adicionar efeito de hover nos botões

## 📺 Tutorial no YouTube

<a href="https://www.youtube.com/watch?v=6Ok-kUrBGp8" target="_blank">
 <img src="https://img.youtube.com/vi/6Ok-kUrBGp8/maxresdefault.jpg" width="100%" height="auto" />
</a>

## ⚖️ Aviso legal

Projeto de fãs, sem fins comerciais e sem ligação à Nintendo, à Illumination ou à Universal Pictures. Super Mario Bros. e as personagens associadas são marcas da Nintendo. As imagens do site são frames do vídeo incluído no projeto e o trailer pertence aos respetivos detentores de direitos.
