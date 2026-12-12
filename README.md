# Foundry Barbell Club

Site demonstrativo de um clube de força, com páginas em português, inglês e espanhol. O conteúdo e a navegação são HTML. O CSS define o visual compartilhado, e o JavaScript atualiza o resumo da simulação de treino e complementa a navegação. A simulação mantém as escolhas na página atual e não coleta dados pessoais.

## Desenvolvimento

Use Node.js 24 LTS.

```sh
npm ci
npm run dev
```

Edite o conteúdo em `index.html`, `en.html` e `es.html`. As três páginas compartilham `styles.css`, `main.js` e as fontes locais em `assets/`. O favicon e as licenças das fontes ficam em `public/`.

## Build e publicação

```sh
npm run build
npm run preview
```

`npm run preview` serve a build local para conferência. Para publicar, copie o conteúdo de `dist/` para a raiz ou um subdiretório de uma hospedagem estática e use `index.html` como página inicial. Mantenha a estrutura de pastas e os nomes dos arquivos. A hospedagem serve os arquivos por HTTP ou HTTPS sem Node.js e sem regras de rotas específicas.

## Testes E2E

```sh
npx playwright install chromium
npm run test:e2e
```

O Playwright gera e serve a build localmente para verificar a navegação, os idiomas, o layout responsivo e a simulação de treino.

## Licença

Código sob a [licença MIT](LICENSE). As fontes têm licenças próprias em [public/licenses](public/licenses).
