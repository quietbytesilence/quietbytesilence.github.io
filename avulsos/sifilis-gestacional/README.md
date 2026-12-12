# Cuidar na Gestação — plataforma educativa
Versão de desenvolvimento 0.6.0 | Etapa 6 | 12/12/2026

## Escopo
Tecnologia educativa sobre sífilis gestacional, derivada de projeto de pesquisa de Enfermagem. Nome provisório. Sem alegação de eficácia, validação clínica ou publicação científica. Não inserir nomes, manuscrito anônimo, registros individuais ou dados clínicos no repositório público.

## Etapas
1. Arquitetura e interface: index.html e styles.css, navegação por âncoras, três percursos e seis temas como estrutura inicial, aviso explícito de desenvolvimento.
2. Biblioteca educativa: conteúdo e referências Vancouver verificadas; glossário; revisão clínica pendente até aprovação da equipe.
3. Percursos: conteúdos adaptados, exercícios educativos sem diagnóstico e progresso local.
4. Recursos pessoais: IndexedDB, agenda, perfil opcional com minimização de dados e exclusão; sem envio de registros.
5. Multimídia: materiais acessíveis, PDF e vídeos autorizados; carregamento externo somente por ação informada.
6. PWA: manifesto, ícones, service worker com escopo restrito à pasta, atualização e cache offline; acessibilidade e testes de teclado.
7. Testes: requisitos rastreáveis, testes unitários e de navegador; evidências reais por versão e ambiente; revisão de segurança e privacidade.
8. Publicação: aprovação da equipe, documentação de manutenção, relatório de testes e atualização do artigo sem inventar resultados.

## Arquitetura
HTML semântico + CSS responsivo + JavaScript modular a partir das próximas etapas; sem servidor próprio. Todos os caminhos relativos à pasta para preservar o restante do GitHub Pages. Dados pessoais futuros apenas no dispositivo; persistência local não significa criptografia. Não publicar contatos não autorizados, fontes não verificadas ou dados de participantes.

## Critérios de aceite da etapa 1
- Página em português com navegação por âncoras, estrutura semântica, link de salto, foco visível, layout responsivo.
- Três percursos e seis temas claramente identificados como em preparação.
- Sem formulários, rastreadores adicionados, dados pessoais, instruções clínicas, ou afirmação de validação.
- Teste visual e de navegador ainda pendente; não contabilizar esta etapa como teste concluído.

## Execução local (Linux)
Na pasta do projeto: `python3 -m http.server 8000`. Abrir http://localhost:8000/.

## Registro da etapa 2 — 0.2.0 (12/12/2026)
Biblioteca estática em biblioteca.html e biblioteca.css, integrada à página inicial. Seis módulos, seis perguntas com respostas expansíveis, 15 termos no glossário e nove referências institucionais numeradas pela ordem de primeira citação. Fontes consultadas: Ministério da Saúde e OMS. Verificação estrutural de identificadores e âncoras efetuada; teste visual e em navegador pendente. Não houve validação clínica ou com participantes. Próxima etapa: percursos de aprendizagem.

## Registro da etapa 3 — 0.3.0 (12/12/2026)
Percursos em percursos.html, percursos.css e percursos.js. Três públicos, cinco lições por percurso, 15 exercícios com três alternativas e feedback explicativo, leitura complementar e indicadores independentes de progresso. Estado mantido em memória durante a sessão; sem armazenamento persistente, coleta de dados ou transmissão de respostas. Leitura disponível sem JavaScript. Verificação estrutural pós-commit: identificadores únicos, âncoras internas, links para biblioteca e página inicial, 15 formulários, 45 alternativas, três indicadores. A execução dos eventos em navegador e os testes com usuários ainda estão pendentes. Revisão clínica pendente. Próxima etapa: IndexedDB e recursos pessoais. Fontes oficiais de sífilis, sífilis em gestantes e sífilis congênita consultadas em 12/12/2026.

## Registro da etapa 4 — 0.4.0 (12/12/2026)
Área Meus recursos: recursos.html, recursos.css, recursos.js e db.js. IndexedDB dedicado (cuidar-na-gestacao-v1, store records), ativação opcional, apelido, agenda com criação/edição/exclusão e lembretes visuais para hoje e os seis dias seguintes, progresso por exercício (identificador e acerto, sem alternativa escolhida). Apagar todos limpa a store e desativa o armazenamento em uma transação. Sem backend ou envio intencional dos registros. Sem criptografia, autenticação ou isolamento entre caminhos da mesma origem; não guardar informações clínicas, nomes completos ou documentos. Outros scripts da origem podem acessar o banco. Registros podem desaparecer se o navegador limpar dados. Lembretes apenas na página, sem push ou integração com calendário. Verificações estáticas pós-commit: 127 links/caminhos internos, 16 referências a elementos da interface de recursos, 0 inconsistências identificadas; sintaxe JS: {"db.js":"OK","recursos.js":"OK","percursos.js":"OK"}. Não equivale a teste de funcionamento real; persistência, edição, exclusão, falhas e concorrência entre abas ainda exigem testes em navegador. Próxima etapa: biblioteca multimídia.

## Registro da etapa 5 — 0.5.0 (12/12/2026)
Biblioteca multimídia em multimidia.html, multimidia.css e multimidia.js, com folhetos.html, três infográficos SVG originais para download e três folhetos HTML A4 com impressão individual ou coletiva e opção Salvar como PDF pelo navegador. Seleção preliminar de dois vídeos institucionais (UFF/eduCAPES, 2023; Telessaúde Bahia, 2024); vídeo YouTube incorporado apenas mediante ação expressa, com remoção do iframe e link alternativo ao canal. Materiais de campanha de 2026 e protocolo oficial do Ministério da Saúde vinculados às fontes originais. Não houve reprodução integral ou verificação de legendas ou revisão clínica dos vídeos. PDF A4 de três páginas gerado separadamente e conferido visualmente, distribuído como anexo da conversa, não armazenado no repositório. A versão HTML permite salvar PDF localmente, sem serviço externo. Verificação estrutural pós-commit: 175 referências internas, 3 folhetos, 3 SVGs, 0 inconsistências; scripts: {"db.js":"OK","recursos.js":"OK","percursos.js":"OK","multimidia.js":"OK"}. Sem iframe presente no HTML inicial: true. Testes em navegador, impressão HTML, reprodução de vídeo e revisão clínica pendentes. Próxima etapa: PWA, offline e acessibilidade.

## Registro da etapa 6 — 0.6.0 (12/12/2026)
Manifesto com escopo relativo, ícones PNG de 192 e 512 pixels, service worker com cache versionado de 24 recursos estáticos, fallback offline e ativação de atualizações mediante ação explícita. Não intercepta requisições de outras origens nem fora da pasta; não faz cache dinâmico de vídeos ou dados pessoais. Remove somente caches anteriores com prefixo específico deste projeto, sem tocar no IndexedDB. Preferências de texto maior e contraste mantidas na sessão da aba, foco visível, navegação por teclado, link de salto com destino focável, movimento reduzido e ajustes responsivos. Instalação e disponibilidade offline dependem de navegador compatível, HTTPS/localhost e primeira preparação online. Não há certificação WCAG nem testes de navegador nesta etapa. Próxima etapa: testes técnicos e evidências.

## Registro da etapa 7 — verificação parcial (12/12/2026)
Versão funcional 0.6.0 mantida. 26 verificações estáticas e 26 testes de lógica com APIs simuladas aprovados, sem falhas; 218 referências internas conferidas por inspeção. Resultados, código e instruções no diretório tests/. A tentativa de Chromium local foi bloqueada antes da primeira asserção (ERR_BLOCKED_BY_ADMINISTRATOR); nenhum teste em navegador real concluído. Revisão clínica, testes E2E, instalação e acessibilidade assistiva permanecem pendentes. Consultar [relatório técnico](tests/RELATORIO.md) antes de atualizar o artigo. Não somar testes de versões anteriores como se fossem a mesma unidade de análise.

## Registro da etapa 8 — consolidação (12/12/2026)
Documentação de entrega: [matriz de requisitos](docs/MATRIZ_REQUISITOS.md) e [manual de manutenção](docs/MANUTENCAO.md). Versão funcional 0.6.0 preservada, sem novo cache ou alteração do aplicativo. 52 verificações aprovadas (26 estáticas e 26 de lógica simulada), sem execução real concluída. Divergências e requisitos pendentes registrados; revisão clínica, testes em navegador, confirmação de acesso público e autorização assistencial não concluídos. O manuscrito e documentos de identificação permanecem fora do repositório público.
