// As fases da abelha seguem a vida real de uma operária: cada idade tem um trabalho.
// haz = perigos: ave [primeiro segundo, intervalo], vespa/teia/sapo/nuvem = quantidade.
const MISSOES = [
  { id: 'limpar', tipo: 'limpar', fundo: 'dentro', dia: 1, nome: 'Faxineira', quem: 'rainha', tempo: 65, meta: { limpas: 18 },
    fala: 'Bem-vinda! Limpe os alvéolos sujos. Eu só ponho ovo em alvéolo limpinho.', dica: 'Arraste o dedo e fique em cima do alvéolo sujo',
    fato: 'O primeiro trabalho da abelha que nasce é faxina: ela limpa os alvéolos, a começar pelo dela.' },
  { id: 'nutrir', tipo: 'nutrir', fundo: 'dentro', dia: 5, nome: 'Nutriz', quem: 'rainha', tempo: 75, meta: { criadas: 5 },
    fala: 'As larvas estão com fome. Pegue comida no pote e leve até elas, sem deixar nenhuma passar fome.', dica: 'Pegue comida no pote, lá embaixo',
    fato: 'As nutrizes visitam cada larva centenas de vezes por dia. Depois a célula é fechada com cera, e lá dentro a larva vira abelha.' },
  { id: 'cera', tipo: 'cera', fundo: 'dentro', dia: 14, nome: 'Construtora', quem: 'rainha', tempo: 60, meta: { favos: 10 },
    fala: 'Precisamos de favo novo! Apanhe as escamas de cera e encaixe nos hexágonos.', dica: 'Pegue a cera que cai. Desvie dos pingos de água',
    fato: 'A cera sai em escamas da barriga da própria abelha. O hexágono guarda mais mel gastando menos cera.' },
  { id: 'guarda', tipo: 'guarda', fundo: 'colmeia', dia: 19, nome: 'Guardiã', quem: 'guarda', tempo: 90, meta: { vespas: 20 },
    fala: 'Hoje você vigia a porta. Trombe nas vespas antes que entrem. Mas deixe nossas irmãs passarem!', dica: 'Trombe só nas vespas',
    fato: 'A guardiã reconhece as irmãs pelo cheiro. Quem chega com cheiro de outra colmeia é barrada.' },
  { id: 'campo', tipo: 'campo', fundo: 'campo', dia: 22, nome: 'Campo florido', quem: 'guarda', tempo: 110, meta: { nectar: 8, polen: 6 },
    fala: 'Chegou a hora de voar! Girassol e margarida dão pólen. Ipê e lavanda dão néctar. Traga tudo antes de anoitecer.', dica: 'Pouse numa flor e espere encher',
    flores: { girassol: 3, margarida: 3, ipe: 4, lavanda: 4 }, haz: { ave: [26, 15], vespa: 1 },
    fato: 'Carregada, a abelha pode levar quase metade do próprio peso. Por isso o voo fica mais lento na volta.' },
  { id: 'danca', tipo: 'danca', fundo: 'dentro', dia: 24, nome: 'A dança', quem: 'guarda', tempo: 70, meta: { dancas: 6 },
    fala: 'Você achou flores! Agora conte às irmãs onde elas estão, dançando. No favo, para cima quer dizer "na direção do sol".', dica: 'Risque no favo a direção da flor',
    fato: 'O ângulo da dança mostra a direção em relação ao sol, e a duração mostra a distância. Karl von Frisch decifrou isso e ganhou o Nobel em 1973.' },
  { id: 'riacho', tipo: 'campo', fundo: 'riacho', dia: 27, nome: 'Riacho', quem: 'rainha', tempo: 115, meta: { agua: 9, nectar: 7 },
    fala: 'A colmeia está quente demais! Traga água do riacho. E voe longe da boca do sapo.', dica: 'A água brilha em cima do riacho',
    flores: { ipe: 3, lavanda: 4, margarida: 1 }, aguas: 8, haz: { sapo: 2, teia: 1, ave: [38, 20] },
    fato: 'As abelhas espalham gotinhas de água e batem as asas para refrescar a colmeia. As crias precisam de uns 35 graus.' },
  { id: 'pomar', tipo: 'campo', fundo: 'pomar', dia: 31, nome: 'Laranjal', quem: 'rainha', tempo: 115, meta: { nectar: 11, poli: 9 }, cultura: 'laranja',
    fala: 'O laranjal abriu! Vá de laranjeira em laranjeira, sem trocar de flor, e veja as laranjas nascerem.', dica: 'Duas laranjeiras seguidas: polinizou!',
    flores: { laranja: 9, margarida: 2, lavanda: 3 }, haz: { ave: [18, 13], vespa: 1, teia: 3 },
    fato: 'Numa mesma viagem, a abelha costuma visitar só um tipo de flor. É isso que faz dela uma polinizadora tão boa.' },
  { id: 'cafezal', tipo: 'campo', fundo: 'cafezal', dia: 36, nome: 'Cafezal', quem: 'rainha', tempo: 120, meta: { nectar: 13, poli: 12 }, cultura: 'cafe',
    fala: 'A florada do café dura poucos dias, e vem chuva aí. É a sua maior viagem. Boa sorte, campeã!', dica: 'Passe por baixo da chuva só quando ela abrir',
    flores: { cafe: 11, lavanda: 2, ipe: 2 }, haz: { ave: [14, 11], vespa: 2, teia: 2, nuvem: 2 },
    fato: 'O café arábica consegue se polinizar sozinho, mas a visita das abelhas costuma aumentar a produção.' },
];
const LIVRE = [
  { fundo: 'campo', nome: 'Campo florido', pede: 'campo', flores: { girassol: 3, margarida: 3, ipe: 4, lavanda: 4 }, haz: { ave: [20, 14], vespa: 1, teia: 1 } },
  { fundo: 'riacho', nome: 'Riacho', pede: 'riacho', flores: { ipe: 3, lavanda: 4, margarida: 2 }, aguas: 7, haz: { ave: [20, 15], sapo: 2, teia: 1 } },
  { fundo: 'pomar', nome: 'Laranjal', pede: 'pomar', flores: { laranja: 9, margarida: 2, lavanda: 3 }, haz: { ave: [16, 12], vespa: 1, teia: 2 } },
  { fundo: 'cafezal', nome: 'Cafezal', pede: 'cafezal', flores: { cafe: 11, lavanda: 2, ipe: 2 }, haz: { ave: [14, 11], vespa: 2, teia: 2, nuvem: 2 } },
].map(x => ({ ...x, tipo: 'campo', livre: true, id: 'livre-' + x.fundo, tempo: Infinity, meta: {}, dica: 'Junte mel até a energia acabar' }));
const MELHORIAS = [
  { id: 'asa', img: 'asa', nome: 'Asas fortes', txt: 'Voa mais rápido' },
  { id: 'papo', img: 'nectar', nome: 'Papo maior', txt: 'Leva mais carga por viagem' },
  { id: 'folego', img: 'mel', nome: 'Mais fôlego', txt: 'A energia dura mais' },
], PRECO = [40, 80, 140];
const ICONE = { limpas: 'favo', criadas: 'larva', favos: 'favo', vespas: 'vespa', nectar: 'nectar', polen: 'polen', agua: 'agua', poli: 'laranja', dancas: 'abelha' };
const NOMEMETA = { limpas: 'alvéolos limpos', criadas: 'larvas criadas', favos: 'favos prontos', vespas: 'vespas expulsas', nectar: 'de néctar', polen: 'de pólen', agua: 'de água', poli: 'polinizações', dancas: 'danças certas' };
