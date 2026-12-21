# Trabalho atual · Revisão documental

Esta pasta é uma alternativa à colorização anterior. A galeria e o comparativo anteriores não foram alterados.

- A galeria apresenta 26 registros. Há 23 cópias derivadas dos recortes originais e três fotos já coloridas, reutilizadas sem edição (Cássio Tabaranã, Adauto Moreira e Fábio Lobo).
- Cada cópia PNG usa os mesmos pixels de origem nas mesmas coordenadas. Aplicou-se uma curva suave de contraste, com deslocamento idêntico nos três canais de cada pixel, sem recorte adicional, redimensionamento, nitidez sintética, remoção de manchas ou colorização. O limite foi de 10 níveis por canal; 14 nos recortes 21 e 23. Tons presentes nas fontes foram mantidos.
- No comparativo, o botão “Detalhe do uniforme” só muda a janela de visualização de ambas as fotos. O PNG para download está inteiro.
- O piloto foi o registro 10, Rubens Lameira Barros. As 23 saídas foram comparadas numericamente às fontes: dimensões iguais, diferença de tonalidade dentro do limite e relações entre os canais preservadas. Não se certificam detalhes que já eram ilegíveis na fonte.
- Períodos e observações foram mantidos como no acervo anterior. A presença de duas entradas para uma mesma foto corresponde a períodos diferentes.
- Em modo de economia de dados, a galeria carrega apenas as fotos próximas da tela; o ZIP de todas as fotos continua opcional.

## Reproduzir

Com Python, Pillow e NumPy instalados, execute `python3 processar.py Corregedores_Aprimorados.zip .`. O script só lê as entradas em `Corregedores/Originais/`; não usa os PNGs reconstruídos como fonte. Para rodar só o piloto: `python3 processar.py Corregedores_Aprimorados.zip . --piloto 10`.
