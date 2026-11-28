import referenceSequences from "./references.json";
import { teachingFragments } from "./teaching-fragments";

export type PhaseCase = {
  id: number;
  title: string;
  subtitle: string;
  sequences: { name: string; sequence: string; accession: string | null }[];
  sampleName: string;
  answer: string;
  clues: [string, string, string];
  veredito: string;
};

function getTeachingSequences(phase: "1" | "2" | "3") {
  return referenceSequences[phase].map((record) => ({
    ...record,
    sequence: teachingFragments[phase][record.accession ?? "sample"],
  }));
}

export const cases: PhaseCase[] = [
  {
    id: 1,
    title: "O Caso do Frasco Trocado",
    subtitle: "Durante a reorganização do herbário, um frasco de musgo foi trocado na bancada. A etiqueta caiu e ninguém sabe qual cultura ficou aberta ao lado da amostra. A equipe reuniu registros de bancada e pequenos trechos de DNA para reconstruir o ocorrido.",
    sequences: getTeachingSequences("1"),
    sampleName: "Amostra_Contaminada",
    answer: "Musgo dourado",
    clues: [
      "O trecho tem só 8 bases do marcador cloroplastidial rpoB-rps11; sozinho, não identifica a espécie.",
      "A troca ocorreu na bancada B, onde dois frascos de musgo estavam lacrados.",
      "O livro de bancada aponta o lote EF173136.1 como o único aberto junto à amostra.",
    ],
    veredito: "A cadeia de custódia aponta o Musgo dourado (EF173136.1). O trecho curto ficou igual ao Musgo-cordão I, mas essa semelhança não prova a origem.",
  },
  {
    id: 2,
    title: "Surto na Estufa",
    subtitle: "Depois de um ciclo de nebulização, manchas de bolor apareceram em várias mudas da estufa. As culturas de referência ficam em armários diferentes, mas o registro de acesso está incompleto. Cruze os fragmentos de ITS com o histórico da estufa para rastrear o lote envolvido.",
    sequences: getTeachingSequences("2"),
    sampleName: "Amostra_Contaminada",
    answer: "Bolor multicolorido",
    clues: [
      "O ITS do DNA ribossomal ajuda a comparar fungos, mas proximidade não confirma a origem do surto.",
      "O surto começou após a nebulização do armário 3.",
      "O inventário registra o lote FJ556909.1 como o único aberto no armário 3.",
    ],
    veredito: "O inventário liga o incidente ao Bolor multicolorido (FJ556909.1); a sequência é evidência de semelhança, não prova isolada da fonte.",
  },
  {
    id: 3,
    title: "Amostra Adulterada",
    subtitle: "Um arquivo de sequência foi anexado a um frasco de líquen, mas os códigos do rótulo e do registro digital não coincidem. A equipe suspeita que os dados foram trocados durante o transporte. Reconstrua o caminho da caixa fria e confronte os registros com a árvore.",
    sequences: getTeachingSequences("3"),
    sampleName: "Amostra_Contaminada",
    answer: "Liquen cinzento",
    clues: [
      "O ITS compara fungos associados a líquenes; o trecho curto não identifica sozinho a fonte da adulteração.",
      "O arquivo foi adulterado durante o envio em uma caixa fria.",
      "A etiqueta da caixa aponta para o registro DQ525525.1.",
    ],
    veredito: "A cadeia de custódia aponta o Líquen cinzento (DQ525525.1); a proximidade genética, sozinha, não determina a origem.",
  },
  {
    id: 4,
    title: "Contaminação Cruzada",
    subtitle: "Uma remessa foi reembalada depois que o laboratório detectou sinais de contaminação cruzada. O manifesto está incompleto e há referências de Norovírus GII de anos diferentes. Reúna a evidência genética e o histórico de expedição para descobrir qual lote esteve ligado ao incidente.",
    sequences: [
      { name: "Amostra_Contaminada", accession: null, sequence: "ACGTAACT" },
      { name: "Norovirus GII 2015", accession: "KX789176.1", sequence: "TCGTAACT" },
      { name: "Norovirus GII 2010", accession: "KX789175.1", sequence: "CCATAACT" },
      { name: "Norovirus GII 2008", accession: "KX789174.1", sequence: "TCGCAATT" },
    ],
    sampleName: "Amostra_Contaminada",
    answer: "Norovirus GII 2015",
    clues: [
      "O fragmento parcial do capsídeo permite comparar linhagens de Norovírus GII, mas não prova sozinho a origem.",
      "A contaminação foi detectada durante a reembalagem de uma remessa.",
      "O manifesto associa o lote reembalado ao registro KX789176.1.",
    ],
    veredito: "O manifesto liga o incidente ao Norovírus GII 2015 (KX789176.1); a sequência é uma evidência, não uma prova isolada da fonte.",
  },
];
