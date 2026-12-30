# Diário local • 21/12/2026

13h40 BRT — retomada após interrupção. Backup em backup-antes-corpo. Testes da versão anterior passaram na rota completa, nas três portas de motorista, na alternativa por passageiro e na recusa com ambas as portas obstruídas.

Janelas de trabalho previstas até 15h40 BRT
- 13h40–14h10 • preparar modelo adulto, materiais, esqueleto e clipes de locomoção.
- 14h10–14h40 • encaixe no piso, volante e portas, transições e revisão em movimento.
- 14h40–15h10 • pedestres, apresentação, ambiente e experiência de controle.
- 15h10–15h40 • regressões, desempenho, versões recuperáveis e documentação.

19h33 BRT — retomada. Horizonte revisado para aproximadamente 21h31. Preparados clipes Rocketbox de respiração, marcha e corrida, esqueleto e texturas. Inspeção da primeira versão em repouso e em movimento confirmou o novo corpo e mostrou que faltava um volante físico. Segunda cópia dos scripts em backup-corpo, dependências comuns no diretório principal.

19h36 — carros com volante e braços orientados por cinemática inversa, dois adultos Rocketbox e transições com aceleração e desaceleração no jogo principal. Testes concluíram a missão, bloqueio nos dois lados, passagem alternativa e uso repetido de E nos três carros. Varredura acelerada amostrou todos os 891 traçados em 113.315 quadros simulados, sem coordenada inválida ou personagem dentro de edifício na amostra. A leitura de alguns dedos dos pés abaixo do piso motivou ajustes na orientação dos tornozelos. Iniciado teste em tempo real no Chrome em segundo plano para medir estabilidade e tempos por quadro.

19h40 — corrigida a inclinação da coluna que erguia a perna ao abrir a porta. A saída pelo passageiro passou a ter o tempo adicional para atravessar o banco. Os testes agora acompanham o final da transição. As 192 combinações de orientação, carro e parede passaram. A seta consulta o grafo dos eixos viários, com rota até o destino a partir de 887 de 891 linhas. As quatro isoladas usam indicação em linha reta. Versão em backup-animacao.

19h42 — nova versão no diretório principal. Rota por grafo, minimapa orientado pela câmera, leitura da rua mais próxima, áudio local opcional, telhados, janelas, sacadas e araucárias. Repetida a missão com inspeção de saída e chegada sem enviar mídia. Teste prolongado mede a versão das 19h36 e os testes de regressão verificam as revisões posteriores.

19h46 — quatro modelos de adultos, animação de pálpebras, dedos e olhar, distribuição de pedestres nas calçadas próximas. Medição de 24 combinações de acesso com dois lados, três carros e quatro intervalos de atualização. Pior distância entre a aproximação da palma e o alvo durante a fase de contato acima de 98% foi de 11 mm na maçaneta externa e 41 mm na alça interna. No volante, 19 mm em repouso. Esses números medem pontos de referência do esqueleto, não a superfície dos dedos. A curva de transferência de peso e o puxador interno foram recalibrados com base na primeira execução.

20h00 — 72 medições em tempo real, 18.504 quadros cobrindo 3 câmeras e 4 distâncias em seis movimentos. A cabeça permaneceu no enquadramento. O deslizamento da ponta do pé durante apoio, medido por velocidade mediana em cada tomada, teve média de 0,097 m/s andando e 0,433 m/s correndo. Ajustado o apoio para alternar calcanhar e ponta do pé. A comparação é feita no mesmo percurso com controles reais no Chrome.

20h05 — o segundo ciclo de 18.504 quadros mediu 0,0016 m/s de deslizamento andando, 0,0035 m/s correndo e 0,0016 m/s no retorno. A métrica corresponde à média das medianas durante o apoio da ponta dos pés na rota controlada. Não inclui escadas ou relevo, que o protótipo não simula.

20h07 — colisão orientada pelo chassi, com aproximação lateral para estacionar, obstáculos da praça e troncos. As 192 combinações de entrada, a missão e a verificação de E passaram novamente. O movimento do volante agora altera as rodas dianteiras e as lanternas acompanham a frenagem.

20h26 — mais de 440 trechos avaliados em tempo real na primeira revisão. O teste de colisões orientadas pela carroceria aplicou 384 combinações de velocidade, marcha e direção dentro de paredes fechadas, sem transposição. Incluídos horário alternativo, mapa com destino livre depois da missão, interação com os dois bancos e animação sentada do mesmo esqueleto. A revisão visual do banco motivou separar obstáculo físico de obstrução da câmera.

20h30 — garoa, pavimento molhado, ruído de chuva no modo de som opcional. O primeiro teste descobriu um nó de ganho não inicializado depois de alternar o som e o mapa. Corrigido e repetido com sucesso. Perfil de resolução mede a janela do WebGL, os intervalos entre quadros e amostras do enquadramento sem exportar imagens.
