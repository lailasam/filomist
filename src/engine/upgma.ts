export type Sequence = { name: string; sequence: string };

export type UPGMACluster = {
  name: string;
  members: string[];
  height: number;
  left?: UPGMACluster;
  right?: UPGMACluster;
};

const nucleotideMasks: Record<string, number> = {
  A: 1,
  C: 2,
  G: 4,
  T: 8,
  R: 5,
  Y: 10,
  S: 6,
  W: 9,
  K: 12,
  M: 3,
  B: 14,
  D: 13,
  H: 11,
  V: 7,
  N: 15,
};

export function parseFasta(text: string): Sequence[] {
  const records: Sequence[] = [];
  let name = "";
  let sequence = "";

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith(">")) {
      if (name) records.push({ name, sequence: sequence.replace(/\s/g, "").toUpperCase() });
      name = line.slice(1).trim();
      sequence = "";
    } else if (line) {
      sequence += line;
    }
  }
  if (name) records.push({ name, sequence: sequence.replace(/\s/g, "").toUpperCase() });
  return records;
}

export function distance(a: string, b: string): number {
  if (a.length !== b.length) {
    throw new RangeError("Aligned sequences must have the same length.");
  }

  let differences = 0;
  for (let i = 0; i < a.length; i++) {
    const aBase = a[i];
    const bBase = b[i];
    const compatible =
      aBase === bBase ||
      ((nucleotideMasks[aBase] ?? 0) & (nucleotideMasks[bBase] ?? 0)) !== 0;
    if (!compatible) differences++;
  }
  return differences;
}

export function distanceMatrix(records: Sequence[]) {
  const matrix = records.map((row) =>
    records.map((col) => distance(row.sequence, col.sequence)),
  );
  return { labels: records.map((record) => record.name), matrix };
}

export function mergeUPGMAClusters(
  clusters: UPGMACluster[],
  matrix: number[][],
  leftIndex: number,
  rightIndex: number,
) {
  if (
    leftIndex === rightIndex ||
    leftIndex < 0 ||
    rightIndex < 0 ||
    leftIndex >= clusters.length ||
    rightIndex >= clusters.length ||
    matrix.length !== clusters.length ||
    matrix.some((row) => row.length !== clusters.length)
  ) {
    throw new RangeError("Cluster indices and distance matrix must have matching dimensions.");
  }

  const left = clusters[leftIndex];
  const right = clusters[rightIndex];
  const merged: UPGMACluster = {
    name: `(${left.name}+${right.name})`,
    members: [...left.members, ...right.members],
    height: matrix[leftIndex][rightIndex] / 2,
    left,
    right,
  };
  const remaining = clusters
    .map((cluster, index) => ({ cluster, index }))
    .filter(({ index }) => index !== leftIndex && index !== rightIndex);
  const nextClusters = [...remaining.map(({ cluster }) => cluster), merged];
  const nextMatrix = Array.from(
    { length: nextClusters.length },
    () => Array(nextClusters.length).fill(0),
  );
  const mergedIndex = nextClusters.length - 1;

  for (let i = 0; i < remaining.length; i++) {
    const { index } = remaining[i];
    nextMatrix[i][mergedIndex] =
      (matrix[index][leftIndex] * left.members.length +
        matrix[index][rightIndex] * right.members.length) /
      merged.members.length;
    nextMatrix[mergedIndex][i] = nextMatrix[i][mergedIndex];

    for (let j = i + 1; j < remaining.length; j++) {
      const { index: otherIndex } = remaining[j];
      nextMatrix[i][j] = matrix[index][otherIndex];
      nextMatrix[j][i] = matrix[index][otherIndex];
    }
  }

  return { clusters: nextClusters, matrix: nextMatrix };
}

export function upgma(records: Sequence[]): UPGMACluster {
  let clusters: UPGMACluster[] = records.map((record) => ({
    name: record.name,
    members: [record.name],
    height: 0,
  }));
  let matrix: number[][] = records.map((row) =>
    records.map((col) => distance(row.sequence, col.sequence)),
  );

  while (clusters.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let best = Infinity;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        if (matrix[i][j] < best) {
          best = matrix[i][j];
          bestI = i;
          bestJ = j;
        }
      }
    }

    ({ clusters, matrix } = mergeUPGMAClusters(clusters, matrix, bestI, bestJ));
  }
  return clusters[0];
}
