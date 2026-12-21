# Colorização seletiva · trabalho atual

Versão adicional de revisão. As três páginas/versões anteriores foram preservadas.

- **23 registros históricos:** máscaras manuais de pele, aplicadas sobre a luminância dos recortes originais, sem mover pixels, alterar enquadramento, interpolar ou reconstruir rosto, uniforme ou insígnias. O ajuste de cor é interpretativo, não uma prova de tonalidade histórica ou de cor de pele.
- **Uniformes e insígnias:** mantidos em tons neutros, sem atribuir cores a medalhas, fitas, emblemas ou tecidos que a fonte não permite confirmar. Nos recortes com dominante da digitalização, ela foi removida da base neutra.
- **Três retratos já coloridos:** arquivos anteriores reutilizados sem edição.
- **Verificação:** a diferença máxima por pixel de luminância ponderada Rec.709 fica abaixo de 1,1 nível em uma escala de 0 a 255. O cálculo considera arredondamento e evita recomposição espacial.
- As caixas permitem comparar as duas fotos lado a lado e ampliar detalhes do uniforme. A galeria mantém o carregamento em sequência, os filtros e o ZIP opcional.

## Reproduzir

Instale Python, NumPy e Pillow. Use `python3 colorir.py Corregedores_Aprimorados.zip .`. O script lê apenas as entradas no diretório `Corregedores/Originais/`. Para gerar o piloto do Barros, acrescente `--piloto 10`.
