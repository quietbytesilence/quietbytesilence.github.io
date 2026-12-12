# Cuidar na Gestação — plataforma educativa
Versão de desenvolvimento 0.3.0 | Etapa 3 | 12/12/2026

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
