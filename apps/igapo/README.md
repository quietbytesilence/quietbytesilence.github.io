# Igapó · Foco livre para Android

Cada sessão de estudo vira uma árvore. A duração é livre, desde alguns segundos até várias horas. O cronômetro usa o tempo efetivamente estudado e desconta as pausas.

[Baixar o APK assinado](https://raw.githubusercontent.com/quietbytesilence/quietbytesilence.github.io/main/apps/igapo/Igapo.apk) · [Prévia do crescimento](https://quietbytesilence.github.io/apps/igapo/)

**Versão 1.0.0** · Android 8 ou superior, com Android System WebView atualizado · 2,1 MiB

## Primeira sessão

1. Escolha a matéria, a atividade e a espécie. É possível cadastrar novas matérias.
2. Toque em **Começar estudo**. Pode abrir outra aplicação ou apagar a tela. Use **Pausar** se quiser parar a contagem durante um intervalo.
3. Toque em **Parar e plantar**. A árvore já fica registrada, mesmo se fechar a ficha sem preencher os campos opcionais.
4. Se quiser, registre assunto, questões e acertos. Anote uma explicação curta ou o motivo de um erro. Ative **Revisões espaçadas** e salve.
5. Abra **Bosque** para tocar numa árvore e recuperar a sessão. Toque no símbolo de adição de um lugar livre para escolher onde plantar a próxima. Cada nova ilha acomoda mais nove árvores.

Em **Ritmo**, toque numa barra do gráfico para abrir o resumo do dia. O histórico permite buscar por matéria, assunto ou trecho da anotação. Esqueceu o cronômetro ligado? Abra a sessão e escolha **Corrigir tempo** para descontar o excesso do final. A árvore é recalculada.

## Como o projeto foi pensado

O [Forest](https://forestapp.cc/) serviu de referência para transformar tempo de foco em uma paisagem acumulada. A ilustração, a identidade visual, o desenho procedural das árvores e a implementação do Igapó foram criados para este projeto.

| Necessidade | Solução escolhida |
| --- | --- |
| Começar sem prever a duração | Cronômetro crescente, início em um toque e encerramento manual. |
| Alternar entre questões, PDFs e videoaulas | A sessão continua em segundo plano. Trocar de aplicativo não causa perda da árvore. |
| Ver que os estudos curtos também contam | A muda cresce imediatamente. Uma curva logarítmica preserva diferenças entre sessões longas. |
| Escolher onde plantar | Ilhas em perspectiva com três planos de profundidade, posição automática ou manual e quatro espécies. |
| Estudar sem excesso de estímulos | Sem sons, anúncios, notificações ou penalidades. Há controles para ocultar o tempo e reduzir movimento. |
| Medir desempenho além das horas | Atividade, assunto, anotações, total de questões e acertos. A meta diária inicial de 60 questões é ajustável. Zero desativa a meta. |
| Voltar aos erros | A revisão apresenta primeiro o assunto. A resposta só aparece ao tocar em **Mostrar anotação**. |
| Acompanhar constância | Tempo líquido por dia e matéria, gráficos de 7 e 30 dias e histórico pesquisável. |
| Preservar os dados | Armazenamento local, exportação aberta e restauração com prévia e confirmação. |

### Crescimento da árvore

A altura simbólica em metros é `6 × ln(1 + minutos / 8)`. A representação em pixels tem escala própria, para a copa caber na ilha e o relógio ficar legível. A altura registrada continua crescendo.

| Tempo líquido | Altura |
| --- | --- |
| 1 minuto | 71 cm |
| 20 minutos | 7,52 m |
| 1 hora | 12,84 m |
| 3 horas | 18,94 m |

A árvore é desenhada em Canvas. A espécie controla a paleta e a silhueta. O identificador de cada sessão determina a distribuição estável dos ramos e folhagens. Há ipê-amarelo, jacarandá, sumaúma e flamboyant.

### Revisão e registro

O calendário usa os dias 1, 3, 5, 9, 12, 18, 24, 45, 60, 80, 100, 140, 200 e 260 a partir da data do estudo. É um plano de estudo configurado no projeto. As revisões aparecem na aba **Revisões**. Uma marca na barra inferior indica as pendentes.

É possível marcar uma revisão feita ou cronometrá-la. Ao concluir uma sessão de revisão vinculada, o estudo original avança para a próxima data futura. A sessão vinculada ganha uma árvore própria. Atrasos não acumulam várias tarefas do mesmo assunto no mesmo dia.

Cada período ativo é armazenado separadamente. O tempo que atravessa a meia-noite é dividido pelos dias correspondentes. Questões e árvores contam na data de conclusão. O relógio usa [SystemClock.elapsedRealtime](https://developer.android.com/reference/android/os/SystemClock#elapsedRealtime()) do Android, que inclui o período de repouso do aparelho. Após reinício do dispositivo, o app usa a diferença entre as datas do sistema. Mudanças manuais do relógio nesse intervalo podem exigir correção.

## Dados e privacidade

O APK não solicita permissões de rede, armazenamento amplo, acessibilidade ou leitura de outros aplicativos. O Android apresenta o seletor de arquivos quando você escolhe importar ou exportar. A fonte, o cenário e o código estão dentro do APK. O app usa o WebView do sistema para a interface, com acesso restrito aos recursos locais.

- **Ajustes → Salvar backup** gera JSON com histórico, matérias, preferências e eventual sessão em andamento. Ao restaurar, essa sessão volta pausada.
- **Ajustes → Exportar planilha** gera CSV em UTF-8 separado por ponto e vírgula, com as sessões concluídas. As datas completas de início e fim estão em UTC.
- **Ajustes → Restaurar backup** valida o JSON e solicita confirmação antes de substituir os dados. Não há mesclagem automática.
- O armazenamento do aplicativo tem limite de aproximadamente 8 MiB para os registros. Os arquivos exportados podem conter anotações pessoais e não são cifrados. Guarde-os em local privado.
- Antes de desinstalar ou limpar os dados do Android, faça um backup. Não há sincronização com servidor.

## Verificação da distribuição

| Item | Valor |
| --- | --- |
| Identificador | `br.com.quietbyte.igapo` |
| APK SHA-256 | `43e9da9ffe0147d816a4dca35e3fc9f57398a4bb9f72ce29e01ae994a5f10b42` |
| Certificado SHA-256 | `7812b1159815ec76a06dacf35923d74fc72c81a5ec66060048b16265489b6dec` |
| Assinatura | RSA 3072 · APK Signature Scheme v2 e v3 |

```sh
sha256sum Igapo.apk
apksigner verify --verbose --print-certs Igapo.apk
```

## Desenvolvimento e testes

A camada Android fica em `src` e usa Java e APIs de plataforma. O modelo de dados está em `assets/core.js`, a paisagem dinâmica em `assets/art.js` e a interface em `assets/app.js` e `assets/events.js`. A página de prévia da pasta raiz não integra o APK.

Para compilar em Linux, use JDK 17 ou 21, Android SDK Platform 35, Build Tools 35.0.0 e zip. Execute os comandos a partir desta pasta, apontando para sua própria chave e um arquivo de senha fora do repositório.

```sh
export ANDROID_HOME="$HOME/Android/Sdk"
export IGAPO_KEY="$HOME/.android/igapo.p12"
export IGAPO_PASS="$HOME/.android/igapo.pass"
export OUT="$HOME/Igapo-local.apk"
bash build.sh
```

Guarde a chave privada com segurança. Atualizações sobre uma instalação existente exigem a mesma assinatura, além do identificador de pacote correspondente. Incremente o código da versão para publicar uma atualização.

```sh
node --test tests/core.test.cjs
# Para o teste de interface, disponibilize Playwright e Chromium.
CHROMIUM=/caminho/para/chromium node tests/ui.cjs
```

Os testes da lógica cobrem sessões curtas e longas, relógio, pausas, meia-noite, correção de tempo, plantio, revisões, backup e CSV. O teste de interface usa uma ponte Android simulada e quatro tamanhos de tela. O seletor nativo de arquivos deve ser verificado também em Android.

A fonte [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) está incluída sob a [SIL Open Font License](assets/OFL.txt).
