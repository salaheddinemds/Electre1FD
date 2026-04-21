import React from 'react';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { Criterion } from '../utils/electre';

interface MatrixInputProps {
  numAlternatives: number;
  numCriteria: number;
  alternatives: string[];
  criteria: Criterion[];
  performanceMatrix: number[][];
  isPreNormalizedMatrix: boolean;
  concordanceThreshold: number;
  discordanceThreshold: number;
  onNumAlternativesChange: (n: number) => void;
  onNumCriteriaChange: (n: number) => void;
  onPerformanceChange: (row: number, col: number, value: number) => void;
  onWeightChange: (col: number, value: number) => void;
  onDirectionChange: (col: number, direction: 'max' | 'min') => void;
  onPreNormalizedMatrixChange: (value: boolean) => void;
  onConcordanceThresholdChange: (value: number) => void;
  onDiscordanceThresholdChange: (value: number) => void;
  onReset: () => void;
  onCalculate: () => void;
}

export const MatrixInput: React.FC<MatrixInputProps> = ({
  numAlternatives,
  numCriteria,
  alternatives,
  criteria,
  performanceMatrix,
  isPreNormalizedMatrix,
  concordanceThreshold,
  discordanceThreshold,
  onNumAlternativesChange,
  onNumCriteriaChange,
  onPerformanceChange,
  onWeightChange,
  onDirectionChange,
  onPreNormalizedMatrixChange,
  onConcordanceThresholdChange,
  onDiscordanceThresholdChange,
  onReset,
  onCalculate,
}) => {
  const totalWeight = criteria.reduce((sum, c) => sum + (Number.isFinite(c.weight) ? c.weight : 0), 0);
  const weightTolerance = 1e-9;
  const hasInvalidPreNormalizedWeights = isPreNormalizedMatrix && totalWeight > 1 + weightTolerance;

  const handleNumberInput = (
    value: string,
    onChange: (n: number) => void,
    min: number = 1
  ) => {
    const num = parseInt(value);
    if (!isNaN(num) && num >= min) {
      onChange(num);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre d'alternatives
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNumAlternativesChange(numAlternatives - 1)}
                disabled={numAlternatives <= 2}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Minus size={20} />
              </button>
              <input
                type="number"
                value={numAlternatives}
                onChange={e => handleNumberInput(e.target.value, onNumAlternativesChange)}
                min={2}
                max={20}
                className="w-20 text-center border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => onNumAlternativesChange(numAlternatives + 1)}
                disabled={numAlternatives >= 20}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre de criteres
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNumCriteriaChange(numCriteria - 1)}
                disabled={numCriteria <= 2}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Minus size={20} />
              </button>
              <input
                type="number"
                value={numCriteria}
                onChange={e => handleNumberInput(e.target.value, onNumCriteriaChange)}
                min={2}
                max={10}
                className="w-20 text-center border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => onNumCriteriaChange(numCriteria + 1)}
                disabled={numCriteria >= 10}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={isPreNormalizedMatrix}
              onChange={e => onPreNormalizedMatrixChange(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Tableau deja pre-normalise
          </label>
          <p className="text-xs text-gray-500 mt-1">
            Cochez si la matrice est deja normalisee (valeurs entre 0 et 1).
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Matrice de Performance</h2>

        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border border-gray-300 bg-gray-50 p-3 text-left font-semibold">
                Alternatives
              </th>
              {Array.from({ length: numCriteria }, (_, j) => (
                <th
                  key={j}
                  className="border border-gray-300 bg-blue-50 p-3 text-center font-semibold"
                >
                  g{j + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatives.map((alt, i) => (
              <tr key={i}>
                <td className="border border-gray-300 bg-gray-50 p-3 font-medium">
                  {alt}
                </td>
                {Array.from({ length: numCriteria }, (_, j) => (
                  <td key={j} className="border border-gray-300 p-1">
                    <input
                      type="number"
                      step="any"
                      value={performanceMatrix[i]?.[j] ?? ''}
                      onChange={e => {
                        const val = parseFloat(e.target.value);
                        onPerformanceChange(i, j, isNaN(val) ? 0 : val);
                      }}
                      className="w-full text-center p-2 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                    />
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-yellow-50">
              <td className="border border-gray-300 p-3 font-semibold">Poids (w)</td>
              {Array.from({ length: numCriteria }, (_, j) => (
                <td key={j} className="border border-gray-300 p-1">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    value={criteria[j]?.weight ?? ''}
                    onChange={e => {
                      const val = parseFloat(e.target.value);
                      onWeightChange(j, isNaN(val) ? 0 : val);
                    }}
                    className="w-full text-center p-2 border-0 focus:ring-2 focus:ring-yellow-500 rounded bg-yellow-50"
                  />
                </td>
              ))}
            </tr>
            <tr className="bg-green-50">
              <td className="border border-gray-300 p-3 font-semibold">Sens</td>
              {Array.from({ length: numCriteria }, (_, j) => (
                <td key={j} className="border border-gray-300 p-1">
                  <select
                    value={criteria[j]?.direction ?? 'max'}
                    onChange={e =>
                      onDirectionChange(j, e.target.value as 'max' | 'min')
                    }
                    className="w-full text-center p-2 border-0 focus:ring-2 focus:ring-green-500 rounded bg-green-50"
                  >
                    <option value="max">Max</option>
                    <option value="min">Min</option>
                  </select>
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        <div className="mt-3 text-sm">
          <span className="font-medium text-gray-700">Somme des poids:</span>{' '}
          <span className={hasInvalidPreNormalizedWeights ? 'text-red-600 font-semibold' : 'text-gray-700'}>
            {totalWeight.toFixed(3)}
          </span>
          {isPreNormalizedMatrix && (
            <span className="text-gray-500"> (doit etre inferieure ou egale a 1)</span>
          )}
        </div>

        {hasInvalidPreNormalizedWeights && (
          <p className="mt-2 text-sm text-red-600">
            La somme des poids ne doit pas depasser 1 pour un tableau pre-normalise.
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Seuils</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seuil de concordance (uc)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={1}
              value={concordanceThreshold}
              onChange={e => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0 && val <= 1) {
                  onConcordanceThresholdChange(val);
                }
              }}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Valeur typique: 0.8</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seuil de discordance (ud)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={1}
              value={discordanceThreshold}
              onChange={e => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0 && val <= 1) {
                  onDiscordanceThresholdChange(val);
                }
              }}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Valeur typique: 0.25</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
        >
          <RotateCcw size={20} />
          Reinitialiser
        </button>
        <button
          onClick={onCalculate}
          disabled={hasInvalidPreNormalizedWeights}
          className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors font-medium shadow-lg"
        >
          Calculer ELECTRE I
        </button>
      </div>
    </div>
  );
};
