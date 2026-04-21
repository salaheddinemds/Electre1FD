export interface Criterion {
  weight: number;
  direction: 'max' | 'min';
}

export interface ElectreInput {
  alternatives: string[];
  criteria: Criterion[];
  performanceMatrix: number[][];
  isPreNormalizedMatrix?: boolean;
  concordanceThreshold: number;
  discordanceThreshold: number;
}

export interface ElectreResult {
  normalizedWeights: number[];
  normalizedMatrix: number[][];
  concordanceMatrix: number[][];
  discordanceMatrix: number[][];
  surclassementMatrix: number[][];
  kernel: string[];
}

export function normalizeWeights(criteria: Criterion[]): number[] {
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return criteria.map(() => 0);
  return criteria.map(c => c.weight / totalWeight);
}

export function normalizePerformanceMatrix(
  performanceMatrix: number[][],
  criteria: Criterion[]
): number[][] {
  const numAlternatives = performanceMatrix.length;
  const numCriteria = performanceMatrix[0].length;

  const normalizedMatrix: number[][] = Array(numAlternatives)
    .fill(null)
    .map(() => Array(numCriteria).fill(0));

  for (let j = 0; j < numCriteria; j++) {
    const columnValues = performanceMatrix.map(row => row[j]);
    const minVal = Math.min(...columnValues);
    const maxVal = Math.max(...columnValues);
    const range = maxVal - minVal;

    for (let i = 0; i < numAlternatives; i++) {
      if (range === 0) {
        normalizedMatrix[i][j] = 1;
      } else if (criteria[j].direction === 'max') {
        normalizedMatrix[i][j] = (performanceMatrix[i][j] - minVal) / range;
      } else {
        normalizedMatrix[i][j] = (maxVal - performanceMatrix[i][j]) / range;
      }
    }
  }

  return normalizedMatrix;
}

export function calculateConcordanceMatrix(
  normalizedMatrix: number[][],
  normalizedWeights: number[]
): number[][] {
  const numAlternatives = normalizedMatrix.length;
  const numCriteria = normalizedMatrix[0].length;
  const concordanceMatrix: number[][] = Array(numAlternatives)
    .fill(null)
    .map(() => Array(numAlternatives).fill(0));

  for (let a = 0; a < numAlternatives; a++) {
    for (let b = 0; b < numAlternatives; b++) {
      if (a === b) {
        concordanceMatrix[a][b] = 1;
        continue;
      }

      let concordance = 0;
      for (let j = 0; j < numCriteria; j++) {
        if (normalizedMatrix[a][j] >= normalizedMatrix[b][j]) {
          concordance += normalizedWeights[j];
        }
      }
      concordanceMatrix[a][b] = concordance;
    }
  }

  return concordanceMatrix;
}

export function calculateDiscordanceMatrix(
  normalizedMatrix: number[][]
): number[][] {
  const numAlternatives = normalizedMatrix.length;
  const numCriteria = normalizedMatrix[0].length;

  let delta = 0;
  for (let i = 0; i < numAlternatives; i++) {
    for (let j = 0; j < numAlternatives; j++) {
      for (let k = 0; k < numCriteria; k++) {
        const diff = Math.abs(normalizedMatrix[i][k] - normalizedMatrix[j][k]);
        if (diff > delta) {
          delta = diff;
        }
      }
    }
  }

  const discordanceMatrix: number[][] = Array(numAlternatives)
    .fill(null)
    .map(() => Array(numAlternatives).fill(0));

  for (let a = 0; a < numAlternatives; a++) {
    for (let b = 0; b < numAlternatives; b++) {
      if (a === b) {
        discordanceMatrix[a][b] = 0;
        continue;
      }

      let allBetterOrEqual = true;
      for (let j = 0; j < numCriteria; j++) {
        if (normalizedMatrix[a][j] < normalizedMatrix[b][j]) {
          allBetterOrEqual = false;
          break;
        }
      }

      if (allBetterOrEqual) {
        discordanceMatrix[a][b] = 0;
      } else {
        let maxDiff = 0;
        for (let j = 0; j < numCriteria; j++) {
          if (normalizedMatrix[b][j] > normalizedMatrix[a][j]) {
            const diff = normalizedMatrix[b][j] - normalizedMatrix[a][j];
            if (diff > maxDiff) {
              maxDiff = diff;
            }
          }
        }
        discordanceMatrix[a][b] = delta === 0 ? 0 : maxDiff / delta;
      }
    }
  }

  return discordanceMatrix;
}

export function calculateSurclassementMatrix(
  concordanceMatrix: number[][],
  discordanceMatrix: number[][],
  concordanceThreshold: number,
  discordanceThreshold: number
): number[][] {
  const numAlternatives = concordanceMatrix.length;
  const surclassementMatrix: number[][] = Array(numAlternatives)
    .fill(null)
    .map(() => Array(numAlternatives).fill(0));

  for (let a = 0; a < numAlternatives; a++) {
    for (let b = 0; b < numAlternatives; b++) {
      if (a === b) {
        surclassementMatrix[a][b] = 1;
      } else {
        surclassementMatrix[a][b] =
          concordanceMatrix[a][b] >= concordanceThreshold &&
          discordanceMatrix[a][b] <= discordanceThreshold
            ? 1
            : 0;
      }
    }
  }

  return surclassementMatrix;
}

export function calculateKernel(
  surclassementMatrix: number[][],
  alternatives: string[]
): string[] {
  const numAlternatives = alternatives.length;
  const kernel: string[] = [];

  for (let b = 0; b < numAlternatives; b++) {
    let isSurpassed = false;
    for (let a = 0; a < numAlternatives; a++) {
      if (a !== b && surclassementMatrix[a][b] === 1) {
        isSurpassed = true;
        break;
      }
    }
    if (!isSurpassed) {
      kernel.push(alternatives[b]);
    }
  }

  return kernel;
}

export function calculateElectre(input: ElectreInput): ElectreResult {
  const normalizedWeights = input.isPreNormalizedMatrix
    ? input.criteria.map(c => c.weight)
    : normalizeWeights(input.criteria);
  const normalizedMatrix = input.isPreNormalizedMatrix
    ? input.performanceMatrix.map(row => [...row])
    : normalizePerformanceMatrix(input.performanceMatrix, input.criteria);
  const concordanceMatrix = calculateConcordanceMatrix(
    normalizedMatrix,
    normalizedWeights
  );
  const discordanceMatrix = calculateDiscordanceMatrix(normalizedMatrix);
  const surclassementMatrix = calculateSurclassementMatrix(
    concordanceMatrix,
    discordanceMatrix,
    input.concordanceThreshold,
    input.discordanceThreshold
  );
  const kernel = calculateKernel(surclassementMatrix, input.alternatives);

  return {
    normalizedWeights,
    normalizedMatrix,
    concordanceMatrix,
    discordanceMatrix,
    surclassementMatrix,
    kernel,
  };
}
