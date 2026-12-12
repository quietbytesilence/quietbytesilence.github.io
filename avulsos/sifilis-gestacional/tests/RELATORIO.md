# Etapa 7 — Relatório técnico (12/12/2026)

Versão funcional avaliada: 0.6.0. Commit de referência: fa1ba8368fb91115ebc99b66d576f7f1d5de0245.

## Evidências executadas
- 26 verificações estáticas (14 de estrutura HTML e integração PWA, 6 de sintaxe JS, 6 complementares), todas aprovadas. 218 referências internas conferidas por comparação com destinos declarados; não equivalem a requisições HTTP.
- 26 testes de lógica executados sobre os scripts originais db.js e sw.js com dublês simplificados das APIs: 12 de armazenamento e 14 de service worker, todos aprovados.
- Arquivos de evidências: estrutura-0.6.0.json e logica-0.6.0.json.
- A soma de 52 refere-se exclusivamente a estas duas categorias. Não somar automaticamente aos 28 testes da versão de 30/11/2026: ambientes, critérios e versões diferem.

## Tentativa de navegador real
Chromium 144.0.7559.96, Linux Debian, Playwright. O ambiente bloqueou a navegação ao servidor HTTP local com ERR_BLOCKED_BY_ADMINISTRATOR antes da primeira asserção. Nenhum teste em navegador real foi concluído; o bloqueio é ambiental, não evidência de falha da aplicação. A cópia local de db.js, percursos.js e sw.js foi comparada aos hashes Git da versão avaliada. Não foi contornada a política de rede. A suíte navegador.cjs foi preparada para testar a interface original em ambiente permitido; ainda não foi executada.

## Reproduzir em Linux
No diretório avulsos/sifilis-gestacional do checkout:
```bash
node tests/logica.mjs
npm install --no-save playwright
npx playwright install chromium
node tests/navegador.cjs
```
Se houver Chromium local compatível, pode-se usar CHROMIUM_PATH=/usr/bin/chromium node tests/navegador.cjs. O relatório de execução real será salvo em tests/resultado-navegador.json. Não usar dados reais. Não publicar node_modules nem resultados com dados pessoais. A suíte real é independente da bateria de lógica e o resultado pode incluir falhas.

## Pendências e limites
- Execução real dos 12 cenários preparados, incluindo interação, agenda, cache offline, foco e responsividade.
- Verificar instalação pelo navegador, atualização entre duas versões efetivamente publicadas, impressão A4, vídeo, outros navegadores e dispositivos, acessibilidade assistiva e WCAG.
- Confirmar disponibilidade do GitHub Pages e revisar a origem compartilhada: outros scripts do mesmo domínio podem acessar IndexedDB; sem criptografia própria. Preferir origem isolada em eventual disponibilização assistencial.
- Revisão clínica e autorização de divulgação pela equipe; avaliação de usabilidade e eficácia educacional não realizada. Não apresentar o protótipo como validado.
- Nenhuma correção funcional foi aplicada nesta etapa porque as verificações executadas não encontraram falhas. A etapa de testes permanece parcialmente concluída até execução em navegador real.
