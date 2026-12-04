# GoalAngle Lab

Interactive football geometry simulator built with vanilla JavaScript and HTML Canvas.

## Português

O GoalAngle Lab demonstra como a aproximação do goleiro reduz o ângulo livre de finalização. Permite ajustar a posição do atacante, o avanço e a cobertura efetiva do goleiro, com métricas em tempo real e projeção angular do gol.

### Executar

Abra `index.html` no navegador. Não há dependências nem etapa de build. Para publicar no GitHub Pages, envie os arquivos à raiz do repositório e selecione a branch principal em Settings > Pages.

### Modelo matemático

Gol de 7,32 m e pequena área de 5,5 m de profundidade. O ângulo total é calculado pela diferença entre as direções das traves (`atan2`). O goleiro é representado por um disco de raio r, cuja cobertura angular é `2 * asin(r / d)` quando a distância d é maior que r. A interseção com o ângulo do gol determina a cobertura. Quando o atacante está dentro ou sobre o disco, considera-se cobertura total. Trata-se de um modelo didático 2D, não de uma previsão de defesas.

## English

Explore how goalkeeper positioning reduces the available shooting angle. Adjust the attacker's position, goalkeeper advancement and effective coverage. The simulator displays distance, free shooting angle and angular coverage in real time, alongside a simplified attacker-view projection.

Open `index.html` in a browser. No dependencies or build required. Deploy directly to GitHub Pages.

The model uses a circular goalkeeper footprint and angular intersection with the goal. It does not account for ball height, shot speed, reaction time or body movement.

## Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas API

## v1.1 — Shooting Simulator

Escolha a mira no campo ou no controle deslizante, inicie a saída do goleiro e chute. A bola percorre uma trajetória rasteira a 18 m/s (valor ilustrativo), com detecção de colisão por segmento contra a cobertura circular do goleiro. O placar registra gols, defesas e chutes para fora. O botão de pênalti posiciona o atacante a 11 m. A saída antecipada é uma experiência geométrica, não uma simulação das regras oficiais de pênaltis.

Aim by clicking the pitch or using the slider, start the goalkeeper rush and shoot. Ground shots use segment-circle collision detection and a running scoreboard. The penalty preset places the shooter 11 m from goal. This is an illustrative model, not a rules-accurate penalty simulator.

## v1.1.1 — Limite de saída / Rush limit

O controle Saída máxima do goleiro define a distância máxima percorrida a partir do centro do gol, em metros. O controle de avanço representa a porcentagem desse limite. Zero mantém o goleiro na linha; o limite é ajustado à distância do atacante, preservando uma separação mínima de 0,65 m. A mira permanece inalterada.

The rush limit sets the maximum travel distance from the goal center in metres. Advancement is a percentage of that limit. Zero keeps the goalkeeper on the goal line.

## v1.1.2 — Controle manual / Manual goalkeeper

W/S avançam e recuam, A/D deslocam lateralmente e Espaço chuta. O movimento funciona durante o chute, com velocidade ajustável e diagonais normalizadas. WASD interrompe a saída automática. No modo manual, o limite de saída restringe a profundidade (eixo Y), não o deslocamento lateral. A separação mínima de 0,65 m é mantida. A colisão considera o movimento relativo da bola e do goleiro.

WASD moves the goalkeeper, Space shoots. Manual movement works during shots, with adjustable speed and normalized diagonals. The rush limit caps forward depth in manual mode.


## v1.1.3 — Mobile UX

Barra fixa de ações no celular (Chutar, Simular saída, Reiniciar), campo compacto e suporte à área segura da tela. Desktop e JavaScript preservados. Instalação: substituir index.html e README.md.

Fixed mobile action bar, compact pitch and safe-area support. Desktop and game logic unchanged.
