# Manual de manutenção e entrega técnica — 0.6.0

## Estado do produto
Protótipo acadêmico, publicado como código no GitHub; uso assistencial não autorizado por esta documentação. Endereço de hospedagem esperado: https://quietbytesilence.github.io/avulsos/sifilis-gestacional/. A disponibilidade pública não foi confirmada. Não publicar manuscrito anônimo, documentos de autoria, dados pessoais ou registros clínicos neste repositório.

## Organização
- index.html: entrada; biblioteca.html: seis módulos e glossário; percursos.html e percursos.js: exercícios; recursos.html, recursos.js e db.js: armazenamento local; multimidia.html, folhetos.html e SVGs: materiais; manifest.webmanifest, pwa.js, pwa.css e sw.js: PWA; offline.html: contingência.
- tests/: relatório, registros JSON e scripts de lógica e navegador. A versão avaliada está identificada no relatório.

## Execução local (Linux)
No diretório do projeto, execute `python3 -m http.server 8000` e acesse http://localhost:8000/. Para testar o comportamento no caminho de hospedagem, use o servidor incluído na suíte de navegador. Execute `node tests/logica.mjs`; para os testes reais, consulte tests/RELATORIO.md. Use apenas dados fictícios.

## Procedimento de revisão e publicação
1. Registrar solicitação, data, responsável e fonte institucional. Mudanças em saúde exigem revisão de Enfermagem antes de publicação assistencial.
2. Alterar os arquivos em versão controlada. Se mudar algum recurso do cache, atualizar a lista de arquivos e a chave de versão em sw.js; não excluir o IndexedDB por atualização.
3. Executar inspeção estática, testes de lógica e navegador real; guardar resultados, ambiente, commit, falhas, correções e retestes. Verificar impressão, legendas, instalação, duas versões sucessivas, responsividade, foco e tecnologias assistivas.
4. Conferir a disponibilização remota, HTTPS, escopo e cache. Não declarar funcionamento antes de observar.
5. Registrar alterações no histórico. Avisar a equipe para eventual atualização do manuscrito somente com evidências reais. Preservar versões anteriores e retirar material clínico desatualizado.

## Privacidade
Armazenamento opt-in, sem backend de registros pessoais; não há criptografia própria ou isolamento por caminho na mesma origem. A agenda registra compromissos genéricos, sem notificação externa. A exclusão limpa os registros da aplicação, não histórico, backups ou dados de outros sites. Não coletar dados reais em testes. Antes da divulgação assistencial, considerar origem dedicada e revisão de riscos.

## Manutenção prevista
Proposta: verificação mensal de links e trimestral de conteúdo, além de revisão imediata quando houver alteração de protocolo oficial ou falha relevante. Prazo de dois anos previsto no projeto de origem, a partir da apresentação do TCC; responsáveis e compromisso ainda não confirmados. A proposta não representa aceite ou garantia de manutenção.

## Critérios de liberação
Aprovação do conteúdo pela equipe, resolução dos requisitos parciais, verificação real de acesso/instalação/offline e armazenamento, avaliação de acessibilidade e autorização expressa de divulgação. A aceitação científica e eventual avaliação com participantes são processos separados.
