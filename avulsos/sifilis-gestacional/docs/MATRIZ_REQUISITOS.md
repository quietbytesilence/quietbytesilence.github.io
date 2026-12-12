# Matriz de rastreabilidade — versão 0.6.0

Data: 12/12/2026. Versão funcional de referência: `fa1ba8368fb91115ebc99b66d576f7f1d5de0245`. Matriz de consolidação dos requisitos do projeto de origem, sem identificação das autoras. Implementado significa presença no código, não validação clínica ou funcionamento comprovado em navegador.

| ID | Requisito | Situação | Evidência | Pendência/aceite |
|---|---|---|---|---|
| R01 | Acesso gratuito sem cadastro obrigatório | Implementado | index.html, biblioteca.html; formulários opcionais | Confirmar publicação e acesso em dispositivos |
| R02 | HTML, CSS, JavaScript e versionamento Git | Implementado | Páginas, scripts e histórico Git | Manter versões e retestes |
| R03 | GitHub Pages e conta dedicada ao projeto | Parcial | Código na pasta avulsos do repositório existente | Disponibilidade pública não confirmada; origem/conta dedicada pendente |
| R04 | Temas educativos sobre sífilis gestacional | Implementado; conteúdo não validado | biblioteca.html: seis módulos, glossário de 15 termos, nove referências institucionais | Revisão de Enfermagem e integração da revisão integrativa |
| R05 | Percursos para gestantes, parcerias e profissionais | Parcial | percursos.html: gestantes, parcerias, rede de apoio; 15 lições e exercícios | Percurso específico de profissionais pendente; aprovar mudança de escopo |
| R06 | Mitos e verdades e atividades educativas | Parcial | Perguntas expansíveis, feedback e exercícios | Revisão do conteúdo e cobertura temática |
| R07 | Textos, imagens e materiais para impressão | Implementado; revisão pendente | três folhetos HTML e três SVG | Testar impressão; revisar materiais |
| R08 | Vídeos próprios da equipe e recursos externos | Parcial | multimidia.html: dois vídeos institucionais selecionados; carregamento mediante ação | Gravar vídeos próprios, revisar fontes, reprodução e legendas |
| R09 | Identificação opcional e armazenamento local | Parcial | db.js, recursos.js: apelido, agenda, progresso; IndexedDB com ativação voluntária | Campos de idade gestacional e nome completo não incluídos por minimização; decisão da equipe; teste nativo |
| R10 | Agenda e registros de acompanhamento | Implementado em código | recursos.html: tipo, data, horário, lembretes internos de sete dias | Testar operações e persistência; sem prontuário ou notificações externas |
| R11 | Exclusão de dados e ausência de backend próprio | Implementado em código | db.js; 12 testes de lógica simulados aprovados | Testar exclusão nativa, abas e falhas; origem compartilhada sem criptografia |
| R12 | PWA, instalação, cache e atualização | Implementado em código | manifest.webmanifest, sw.js, pwa.js; 24 recursos previstos e 14 testes simulados | Testar instalação, offline e atualização entre versões reais |
| R13 | Acessibilidade e responsividade | Parcial | pwa.css: contraste, ampliação, foco, movimento reduzido | Auditoria WCAG, leitores de tela, teclado e dispositivos |
| R14 | Contatos autorizados por e-mail e WhatsApp | Pendente | Sem contatos próprios configurados | Definir canais, responsáveis e autorização; não enviar registros automaticamente |
| R15 | Manutenção por dois anos após TCC | Pendente | Procedimento de manutenção proposto | Confirmar responsáveis e compromisso formal |
| R16 | Validação técnica em navegador e avaliação educativa | Parcial | 26 verificações estáticas + 26 testes de lógica; testes/navegador.cjs preparado | 12 cenários reais ainda não concluídos; revisão clínica e avaliação futura |

## Decisões a ratificar

- Rede de apoio foi implementada no lugar do percurso profissional previsto; manter como quarto percurso ou adequar o escopo mediante decisão da equipe.
- Apelido e compromissos genéricos minimizam informações; não incluir nome completo, diagnóstico, idade gestacional ou resultados sem justificativa, revisão de privacidade e aprovação.
- O repositório de hospedagem é compartilhado. O escopo do service worker limita interceptação, mas não isola IndexedDB de outros scripts da mesma origem. Considerar origem dedicada antes do uso assistencial.
- O código está no repositório. A disponibilidade do endereço público não foi confirmada nesta verificação.

## Evidência de testes

[Relatório](../tests/RELATORIO.md), [estrutura](../tests/estrutura-0.6.0.json) e [lógica](../tests/logica-0.6.0.json). Os 52 resultados não incluem a suíte de navegador nem evidência de aprendizagem ou validação clínica.
