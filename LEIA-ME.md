# Entre Pinheiros 3D · Santa Cândida

Abra index.html no Chrome com WebGL 2 habilitado. Mantenha todos os arquivos juntos. O jogo funciona sem servidor.

## Missão

Caminhe para a direita até as fotos. Volte à rua e escolha um dos três carros. A seta sugere o caminho a partir do terminal e a distância é em linha reta. Siga pela Marechal Mascarenhas de Moraes até a Avenida Paraná e vire à direita. Siga até a Rua Padre João Wislinski. Pare perto da paróquia e entre no marcador a pé.

## Controles

- WASD ou setas para deslocamento e direção. Shift para correr.
- Arraste o mouse para girar a câmera. Role para aproximar ou afastar. C alterna entre acompanhamento, close e visão ampla. H oculta ou restaura a interface.
- E para entrar e sair. Solte antes de apertar novamente. Freie com espaço até parar para sair. A animação tem prioridade sobre a direção. Quando a porta esquerda está obstruída, Lia tenta a porta direita. Se não houver passagem, afaste o carro ou aproxime-se por outro lado.
- M para mapa, R para reiniciar, F para acenar, V para som opcional, ? para ajuda e créditos.
- N alterna dia e fim de tarde. B senta ou levanta perto de um dos dois bancos em frente ao terminal. Para sentar, aproxime-se pelo lado das tábuas do assento.
- Depois da missão, abra o mapa, role para ampliar e arraste para consultar ruas. Clique perto de uma rua para traçar um caminho. Backspace limpa o destino. Os caminhos seguem os eixos conectados da base, sem regras de mão única, sentidos proibidos nem distinção completa entre vias exclusivas e comuns.
- Controle padrão de navegador, experimental. Analógico esquerdo para movimento, direito para giro a pé, gatilhos para acelerar e dar ré, botão superior para interagir e inferior para correr ou frear.

## Créditos e escopo

Os modelos de corpo inteiro e as animações são da biblioteca [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), revisão 18a3637, sob MIT em LICENSE-Rocketbox.md. O jogo converte os modelos Female_Adult_03, Female_Adult_05, Male_Adult_01 e Male_Adult_04 de FBX para glTF. Adaptações incluem materiais, mistura de clipes, apoio dos pés, acompanhamento do volante e interação com puxadores. O modelo anterior Michelle permanece apenas no backup anterior à migração.

Os carros são um esportivo, um sedã e um compacto, sem vínculo com fabricantes. Os três carros compartilham a física de condução. A cidade tem terreno plano, vias com larguras aproximadas e colisão simplificada. Os pedestres percorrem trechos próximos e podem retribuir um aceno. Não há simulação de colisão entre pessoas. Não há tráfego autônomo.

Three.js sob licença MIT, reproduzida em LICENCA-Three.txt.

[GeoCuritiba / IPPUC](https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/Publico_GeoCuritiba_MapaCadastral/MapServer) — limite de bairro, trechos de logradouro, referência cadastral do nº 755. Coordenadas SIRGAS 2000 / UTM 22S convertidas para o sistema local, com oito unidades de simulação por metro. Faixa jogável extra de aproximadamente 75 metros junto à divisa. Uso local, sem finalidade de navegação.

[URBS](https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/URBS_Transporte_Publico/MapServer/0) — localização do terminal.
[Arquidiocese de Curitiba](https://arquidiocesedecuritiba.org.br/paroquia/paroquia-santa-candida/) — endereço da paróquia.

## Estudo de luz e pele

No menu ? abra o estudo. Arraste para girar a câmera, use a rolagem para aproximar e L para alternar entre o retrato e o trecho de rua em primeira pessoa. WASD move a câmera. Voltar à partida preserva o progresso.

O retrato isolado usa a digitalização de Lee Perry-Smith, Infinite-Realities, com licença [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), obtida nos [exemplos do Three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith). Adaptações de escala, material, iluminação e enquadramento. Não há corpo nem animação facial. O trecho é uma interpretação artística da Rua Padre João Wislinski. O jogo principal mantém a malha do IPPUC.

Iluminação Urban Street 01 e materiais Asphalt 02, Red Brick 03 e Concrete Pavement 02 do [Poly Haven](https://polyhaven.com/license), CC0. O panorama é uma referência de luz, sem relação geográfica com Santa Cândida. O estudo usa Babylon.js e carregador glTF sob Apache 2.0, ver Estudo/Babylon-LICENSE.md.
