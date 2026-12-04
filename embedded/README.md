# GoalAngle Lab Embedded — v0.1.0

Experimental ESP32 firmware for motion-controlled football. Independent of the web edition; no web files are replaced.

## Português

Dois MPU6050 permitem controlar a mira e a potência virtual do chute por gestos e movimentar o goleiro por inclinação, inclusive durante o voo da bola. O núcleo C++ calcula cobertura angular, trajetória rasteira, colisão relativa e placar. A saída é telemetria JSON via serial, não uma interface gráfica. Sem sensores, o firmware inicia em modo de demonstração serial.

### Montagem (ESP32 clássico)

| Sinal | ESP32 |
|---|---|
| SDA (ambos) | GPIO 21 |
| SCL (ambos) | GPIO 22 |
| VCC (ambos, módulos compatíveis) | 3.3 V |
| GND | GND |
| AD0 cobrador | GND (0x68) |
| AD0 goleiro | 3.3 V (0x69) |

Use módulos compatíveis com alimentação e lógica de 3,3 V; mantenha os controles imóveis na posição neutra durante a inicialização ou envie `c` para calibrar. Não faça movimentos de chute com cabos presos ao corpo.

### Executar

Abra a pasta `embedded` no PlatformIO (VS Code), ou execute nela `pio run`, `pio run -t upload`, `pio device monitor`. Monitor a 115200 baud. No modo serial, envie caracteres `a/d` para mira, `j/l` para esquerda/direita, `i/k` para avanço/recuo, `x` para parar, espaço para chutar, `r` para nova tentativa. Os comandos de movimento persistem até parar ou alterar o eixo. Com sensores, a inclinação substitui os comandos de movimento e mira.

Estados JSON: 0 pronto, 1 voo, 2 gol, 3 defesa, 4 fora. Cobertura entre 0 e 1. Placar permanece após nova tentativa. Limite de avanço padrão: 8 m, definido em Game.h.

### Testes sem hardware

`g++ -std=c++11 -Wall -Wextra -Iinclude test/native.cpp -o goaltest && ./goaltest`

Cinco cenários: defesa central, gol no canto, chute fora, limite de avanço/cobertura e defesa com goleiro em movimento.

## English

Experimental Arduino-framework ESP32 firmware with two MPU6050 motion controllers, gesture-based aiming and shot speed, tilt-based goalkeeper movement, dynamic ball collision and JSON serial telemetry. A sensor-free serial demo is available. Wiring and commands are listed above. The portable C++ game core can be tested with the command above.

## Status / limitations

Native game tests passed. ESP32 firmware compilation and physical hardware validation are pending. Gesture thresholds are experimental; angular coverage is a 2D circular model, not a full human field-of-view model. No display, wireless interface, vibration or physical ball launcher is implemented. The nominal 100 Hz update loop is not a guaranteed real-time deadline. Future work: sensor filtering, visual telemetry client, haptics and latency measurements.
