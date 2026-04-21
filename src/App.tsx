import { useState, useCallback } from 'react';
import { Calculator, BookOpen } from 'lucide-react';
import { MatrixInput } from './components/MatrixInput';
import { Results } from './components/Results';
import { calculateElectre, Criterion, ElectreResult } from './utils/electre';

function App() {
  const [numAlternatives, setNumAlternatives] = useState(4);
  const [numCriteria, setNumCriteria] = useState(3);
  const [alternatives, setAlternatives] = useState<string[]>(['z1', 'z2', 'z3', 'z4']);
  const [criteria, setCriteria] = useState<Criterion[]>([
    { weight: 3, direction: 'max' },
    { weight: 2, direction: 'max' },
    { weight: 1, direction: 'min' },
  ]);
  const [performanceMatrix, setPerformanceMatrix] = useState<number[][]>([
    [80, 90, 6],
    [60, 50, 2],
    [70, 80, 4],
    [50, 70, 5],
  ]);
  const [isPreNormalizedMatrix, setIsPreNormalizedMatrix] = useState(false);
  const [concordanceThreshold, setConcordanceThreshold] = useState(0.8);
  const [discordanceThreshold, setDiscordanceThreshold] = useState(0.25);
  const [result, setResult] = useState<ElectreResult | null>(null);

  const updateAlternatives = useCallback((n: number) => {
    setNumAlternatives(n);
    const newAlternatives = Array.from({ length: n }, (_, i) => `z${i + 1}`);
    setAlternatives(newAlternatives);

    setPerformanceMatrix(prev => {
      const newMatrix = Array.from({ length: n }, (_, i) =>
        prev[i] ? [...prev[i]] : Array(numCriteria).fill(0)
      );
      return newMatrix;
    });
  }, [numCriteria]);

  const updateCriteria = useCallback((n: number) => {
    setNumCriteria(n);

    setCriteria(prev => {
      const newCriteria = Array.from({ length: n }, (_, i) =>
        prev[i] ? { ...prev[i] } : { weight: 1, direction: 'max' as const }
      );
      return newCriteria;
    });

    setPerformanceMatrix(prev => {
      return prev.map(row => {
        const newRow = Array.from({ length: n }, (_, j) =>
          row[j] !== undefined ? row[j] : 0
        );
        return newRow;
      });
    });
  }, []);

  const handlePerformanceChange = useCallback((row: number, col: number, value: number) => {
    setPerformanceMatrix(prev => {
      const newMatrix = prev.map((r, i) =>
        i === row ? r.map((v, j) => (j === col ? value : v)) : r
      );
      return newMatrix;
    });
  }, []);

  const handleWeightChange = useCallback((col: number, value: number) => {
    setCriteria(prev =>
      prev.map((c, j) => (j === col ? { ...c, weight: value } : c))
    );
  }, []);

  const handleDirectionChange = useCallback((col: number, direction: 'max' | 'min') => {
    setCriteria(prev =>
      prev.map((c, j) => (j === col ? { ...c, direction } : c))
    );
  }, []);

  const handleReset = useCallback(() => {
    setNumAlternatives(4);
    setNumCriteria(3);
    setAlternatives(['z1', 'z2', 'z3', 'z4']);
    setCriteria([
      { weight: 3, direction: 'max' },
      { weight: 2, direction: 'max' },
      { weight: 1, direction: 'min' },
    ]);
    setPerformanceMatrix([
      [80, 90, 6],
      [60, 50, 2],
      [70, 80, 4],
      [50, 70, 5],
    ]);
    setIsPreNormalizedMatrix(false);
    setConcordanceThreshold(0.8);
    setDiscordanceThreshold(0.25);
    setResult(null);
  }, []);

  const handleCalculate = useCallback(() => {
    const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
    if (isPreNormalizedMatrix && totalWeight > 1 + 1e-9) {
      return;
    }

    const electreResult = calculateElectre({
      alternatives,
      criteria,
      performanceMatrix,
      isPreNormalizedMatrix,
      concordanceThreshold,
      discordanceThreshold,
    });
    setResult(electreResult);
  }, [
    alternatives,
    criteria,
    performanceMatrix,
    isPreNormalizedMatrix,
    concordanceThreshold,
    discordanceThreshold,
  ]);

  const criteriaNames = Array.from({ length: numCriteria }, (_, i) => `g${i + 1}`);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-3">
            <Calculator className="text-blue-600" size={32} />
            <h1 className="text-3xl font-bold text-gray-800">
              ELECTRE I - Aide Multicritere a la Decision
            </h1>
          </div>
          <p className="text-center text-gray-600 mt-2">
            Methode d'elimination et de choix traduisant la realite
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Guide d'utilisation</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">1. Configuration</h3>
              <p>Definissez le nombre d'alternatives et de criteres pour votre probleme.</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2">2. Saisie des donnees</h3>
              <p>Remplissez la matrice de performance, les poids et le sens de chaque critere.</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <h3 className="font-semibold text-purple-800 mb-2">3. Calcul</h3>
              <p>Cliquez sur "Calculer" pour obtenir tous les resultats ELECTRE I.</p>
            </div>
          </div>
        </div>

        <MatrixInput
          numAlternatives={numAlternatives}
          numCriteria={numCriteria}
          alternatives={alternatives}
          criteria={criteria}
          performanceMatrix={performanceMatrix}
          isPreNormalizedMatrix={isPreNormalizedMatrix}
          concordanceThreshold={concordanceThreshold}
          discordanceThreshold={discordanceThreshold}
          onNumAlternativesChange={updateAlternatives}
          onNumCriteriaChange={updateCriteria}
          onPerformanceChange={handlePerformanceChange}
          onWeightChange={handleWeightChange}
          onDirectionChange={handleDirectionChange}
          onPreNormalizedMatrixChange={setIsPreNormalizedMatrix}
          onConcordanceThresholdChange={setConcordanceThreshold}
          onDiscordanceThresholdChange={setDiscordanceThreshold}
          onReset={handleReset}
          onCalculate={handleCalculate}
        />

        {result && (
          <Results
            result={result}
            alternatives={alternatives}
            criteriaNames={criteriaNames}
          />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>© MENDAS et ZENNAKI. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
