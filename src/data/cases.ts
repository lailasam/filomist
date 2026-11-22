export type PhaseCase = {
  id: number;
  title: string;
  subtitle: string;
  fasta: string;
  sequences: { name: string; sequence: string }[];
  sampleName: string;
  answer: string;
  clues: [string, string, string];
  veredito: string;
};

export const cases: PhaseCase[] = [
  {
    id: 1,
    title: "O Caso do Frasco Trocado",
    subtitle: "Uma amostra foi misturada no laboratório.",
    fasta: ">Amostra_Contaminada\nATTTAATA\n>Musgo cordao I\nATTTAATA\n>Musgo cordao II\nACTTAATA\n>Musgo dourado\nACTTAATA",
    sequences: [
      { name: "Amostra_Contaminada", sequence: "ATTTAATA" },
      { name: "Musgo cordao I", sequence: "ATTTAATA" },
      { name: "Musgo cordao II", sequence: "ACTTAATA" },
      { name: "Musgo dourado", sequence: "ACTTAATA" },
    ],
    sampleName: "Amostra_Contaminada",
    answer: "Musgo cordao I",
    clues: [
      "O frasco contém uma sequência curta do gene cloroplasto rpoB-rps11.",
      "O Musgo-cordão vive em ambientes úmidos e está relacionado ao registro EF173138.",
      "A amostra compartilha o ramo mais próximo com o Musgo-cordão I.",
    ],
    veredito: "O Musgo-cordão I apresentou distância zero da amostra.",
  },
  {
    id: 2,
    title: "Surto na Estufa",
    subtitle: "Diversas espécies apresentam sinais de contaminação.",
    fasta: ">Amostra_Contaminada\nCGCTCGAT\n>Bolor multicolorido\nCGCTCGAT\n>Bolor brasileiro\nTGCTCTGT\n>Bolor preto\nCGCTCGAC",
    sequences: [
      { name: "Amostra_Contaminada", sequence: "CGCTCGAT" },
      { name: "Bolor multicolorido", sequence: "CGCTCGAT" },
      { name: "Bolor brasileiro", sequence: "TGCTCTGT" },
      { name: "Bolor preto", sequence: "CGCTCGAC" },
    ],
    sampleName: "Amostra_Contaminada",
    answer: "Bolor multicolorido",
    clues: [
      "As evidências foram obtidas de sequências ribossomais 18S.",
      "A amostra corresponde ao perfil do Bolor multicolorido (Aspergillus versicolor).",
      "A amostra forma um agrupamento direto com o Bolor multicolorido.",
    ],
    veredito: "O Bolor multicolorido é o organismo mais semelhante à amostra.",
  },
  {
    id: 3,
    title: "Amostra Adulterada",
    subtitle: "O arquivo original não corresponde ao frasco analisado.",
    fasta: ">Amostra_Contaminada\nAGTAACCC\n>Liquen cinzento\nAGTAACCC\n>Liquen amarelado I\nACTAACTT\n>Liquen amarelado II\nAGTAACTT",
    sequences: [
      { name: "Amostra_Contaminada", sequence: "AGTAACCC" },
      { name: "Liquen cinzento", sequence: "AGTAACCC" },
      { name: "Liquen amarelado I", sequence: "ACTAACTT" },
      { name: "Liquen amarelado II", sequence: "AGTAACTT" },
    ],
    sampleName: "Amostra_Contaminada",
    answer: "Liquen cinzento",
    clues: [
      "O frasco adulterado contém sequências ITS associadas a líquenes.",
      "A amostra corresponde ao Líquen cinzento (Acarospora molybdina).",
      "A árvore UPGMA coloca o Líquen cinzento na mesma folha da amostra.",
    ],
    veredito: "O Líquen cinzento é a origem genética mais próxima.",
  },
  {
    id: 4,
    title: "Contaminação Cruzada",
    subtitle: "O último caso reúne todas as evidências.",
    fasta: ">Amostra_Contaminada\nTCGTAACT\n>Norovirus_GII_2015\nTCGTAACT\n>Norovirus_GII_2010\nCCATAACT\n>Norovirus_GII_2008\nTCGCAATT",
    sequences: [
      { name: "Amostra_Contaminada", sequence: "TCGTAACT" },
      { name: "Norovirus_GII_2015", sequence: "TCGTAACT" },
      { name: "Norovirus_GII_2010", sequence: "CCATAACT" },
      { name: "Norovirus_GII_2008", sequence: "TCGCAATT" },
    ],
    sampleName: "Amostra_Contaminada",
    answer: "Norovirus_GII_2015",
    clues: [
      "A amostra pertence ao gene parcial do capsídeo do Norovírus GII.",
      "Norovírus GII 2015 representa a linhagem encontrada na amostra australiana.",
      "A amostra mantém a menor distância com Norovírus GII 2015.",
    ],
    veredito: "Norovírus GII 2015 corresponde à fonte mais próxima da contaminação.",
  },
];
