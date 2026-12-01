# Áudios da rádio

`holiznacc0/`: 8 faixas de **HoliznaCC0** (Free Music Archive), licença **CC0 1.0**
(domínio público; crédito não é obrigatório, mas aparece no rodapé e no painel da rádio).
Vêm dos álbuns "Ocean Memory", "Lo-fi And Chill", "Lazy Summer Lofi", "Background Music"
e "Public Domain Lofi",
escolhidas a dedo e recodificadas em MP3 128 kbps sem a capa embutida.

A lista de cada estação, com o link da página de cada faixa, fica em `src/lib/radio-stations.ts`.

Só use faixas CC0 ou CC BY. Pixabay não serve: a licença proíbe distribuir o arquivo
"standalone", que é exatamente o que uma rádio faz.

## Onde os arquivos ficam

Os MP3 **não vão para o git** (`.gitignore`). Eles moram no bucket R2 `hiperfoco-media`, nas
mesmas chaves (`radio/...`), servidos por `https://media.hiperfoco.blog`. O site toca de lá
sempre que `S3_PUBLIC_URL` (ou `RADIO_BASE_URL`) está definido.

Para trocar ou adicionar uma faixa: coloque o arquivo nesta pasta, ajuste
`src/lib/radio-stations.ts` e rode `npm run media:upload` (envia só o que ainda não está no
bucket). Uma cópia local dos arquivos fica na máquina de quem fez o upload.

## Chuva

`chuva.mp3`: loop de ~4min27 feito com duas gravações **CC0** do Freesound, normalizadas no
mesmo volume e emendadas com crossfade (início e fim também se cruzam, então o loop não tem costura):

- "Relaxing Indoor Rain", SamsterBirdies: https://freesound.org/people/SamsterBirdies/sounds/686682/
- "Night Rain on an Indoor Skylight", el_boss: https://freesound.org/people/el_boss/sounds/563088/

Feito a partir das prévias MP3 das páginas (também CC0). Para mais qualidade, baixe os
originais logado no Freesound e refaça o loop. Se o arquivo faltar, o site volta pra chuva gerada.
