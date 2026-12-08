# Manutenção da descoberta do site

As páginas públicas têm título, descrição, URL canônica HTTPS, metadados sociais e dados estruturados JSON-LD. O currículo mantém seu `ProfilePage` e sua identidade `Person`. Os cursos usam `Course` com títulos de aulas quando disponíveis. Não foram adicionadas avaliações, certificações, credenciais ou preços inventados.

O sitemap lista documentos públicos canônicos. Telas administrativas, anexos exportados, versões antigas e redirecionamentos têm `noindex, follow`; fragmentos de interface não entram no sitemap. `robots.txt` permite os recursos necessários para renderização. Essas regras não substituem autenticação nem tornam documentos privados.

`site-index.json` oferece títulos, descrições, endereços e listas de aulas às integrações. `llms.txt` é apenas um guia complementar para sistemas que o leem; não é um fator de classificação do Google.

Os grandes dados incorporados dos cursos foram separados em `assets/course-data/`, com nomes derivados de seu conteúdo. Os scripts reconstroem o texto original antes de executar a aplicação, sem alterar aulas, estilos, anotações ou chaves de armazenamento local. Todos esses arquivos precisam acompanhar o HTML em cópias locais; baixar apenas o novo HTML não produz mais uma cópia autossuficiente. Para arquivar uma cópia, preserve o site e sua pasta `assets`.

Após editar títulos, descrições ou URLs canônicas, ou incluir novas páginas:

```bash
python3 scripts/build_search_index.py
```

Novas páginas devem ter `lang`, título único, descrição fiel, URL canônica, metadados sociais e JSON-LD correspondente ao conteúdo real. Não reutilize a URL canônica da página principal em páginas diferentes. Não invente datas de atualização no sitemap.

O arquivo de chave IndexNow na raiz serve à verificação do host para avisos de atualização. O aceite de um aviso não garante indexação. Google Search Console e Bing Webmaster Tools são os lugares para verificar cobertura, enviar o sitemap e inspecionar URLs quando houver acesso às contas. O sitemap está em `https://quietbytesilence.github.io/sitemap.xml`.

Antes de publicar, valide o XML, o JSON-LD, os destinos canônicos e a reconstrução dos dados dos cursos. A interface, os estilos e os scripts da aplicação devem continuar iguais. Não inclua credenciais ou tokens no repositório.
