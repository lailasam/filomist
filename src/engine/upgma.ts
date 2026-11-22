export type Sequence = { name: string; sequence: string };

export type UPGMACluster = {
  name: string;
  members: string[];
  height: number;
  left?: UPGMACluster;
  right?: UPGMACluster;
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
  const size = Math.min(a.length, b.length);
  let differences = 0;
  for (let i = 0; i < size; i++) if (a[i] !== b[i]) differences++;
  return differences;
}

export function distanceMatrix(records: Sequence[]) {
  const matrix = records.map((row) =>
    records.map((col) => distance(row.sequence, col.sequence)),
  );
  return { labels: records.map((record) => record.name), matrix };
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

    const left = clusters[bestI];
    const right = clusters[bestJ];
    const merged: UPGMACluster = {
      name: `(${left.name}+${right.name})`,
      members: [...left.members, ...right.members],
      height: best / 2,
      left,
      right,
    };

    const remaining = clusters.filter((_, index) => index !== bestI && index !== bestJ);
    const nextMatrix: number[][] = [];

    for (let i = 0; i < remaining.length; i++) {
      const remainingIndex = clusters.indexOf(remaining[i]);
      const distances = [
        (matrix[remainingIndex][bestI] * left.members.length +
          matrix[remainingIndex][bestJ] * right.members.length) /
          (left.members.length + right.members.length),
      ];
      nextMatrix[i] = distances;
    }

    const newSize = remaining.length + 1;
    const expanded = Array.from({ length: newSize }, () => Array(newSize).fill(0));
    for (let i = 0; i < remaining.length; i++) {
      expanded[i][newSize - 1] =
        (matrix[clusters.indexOf(remaining[i])][bestI] * left.members.length +
          matrix[clusters.indexOf(remaining[i])][bestJ] * right.members.length) /
          (left.members.length + right.members.length);
      expanded[newSize - 1][i] = expanded[i][newSize - 1];
      for (let j = i + 1; j < remaining.length; j++) {
        const ri = clusters.indexOf(remaining[i]);
        const rj = clusters.indexOf(remaining[j]);
        expanded[i][j] = matrix[ri][rj];
        expanded[j][i] = matrix[ri][rj];
      }
    }

    clusters = [...remaining, merged];
    matrix = expanded;
  }
  return clusters[0];
}
