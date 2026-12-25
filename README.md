# VERITAS ARENA • Jev × Laya

Simulador didático: a notícia é **Fake ou Verdadeira**?
Mesmo texto, dois modelos, 3 tentativas de análise para cada um.

## Como rodar
1. Salve `index.html`, `style.css`, `app.js` e `README.md` nesta pasta
2. Clique com botão direito em `index.html` > **Open with Live Server**

## O que comparar
| Critério | Jev (simulado) | Laya (simulado) |
| :--- | :--- | :--- |
| Onde roda | Nuvem, pela rede | Na sua máquina |
| Velocidade | Centenas de ms | Dezenas de ms |
| Tokens | Texto + enunciado maior | Texto + enunciado menor |
| Custo | US$ 0,042 / 1M tokens | R$ 0,00 |
| Confiança | Calibrada de fábrica | Crua exagerada, calibrada com T = 1,8 |

## As 3 tentativas
1. **Leitura** — o modelo lê o enunciado inteiro
2. **Cruzamento / Pontuação** — sinais são pesados um contra o outro
3. **Veredito / Calibragem** — probabilidade final e Portão
   (abaixo de 60% de confiança, o veredito é INCERTO: humano decide)

## Aviso
Nenhuma API é chamada. As decisões vêm de regras de sinais textuais
no `app.js`. O app ensina os conceitos, não verifica notícias de verdade.