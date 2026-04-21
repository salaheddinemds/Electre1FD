import React from 'react';
import { ElectreResult } from '../utils/electre';
import { SurclassementGraph } from './Graph';

interface ResultsProps {
  result: ElectreResult;
  alternatives: string[];
  criteriaNames: string[];
}

const MatrixTable: React.FC<{
  title: string;
  data: number[][];
  rowLabels: string[];
  colLabels: string[];
  highlightDiagonal?: boolean;
  colorScale?: 'binary' | 'concordance' | 'discordance';
}> = ({ title, data, rowLabels, colLabels, highlightDiagonal, colorScale }) => {
  const getCellColor = (value: number, isDiagonal: boolean) => {
    if (highlightDiagonal && isDiagonal) {
      return 'bg-gray-200';
    }

    if (colorScale === 'binary') {
      return value === 1 ? 'bg-green-100 text-green-800' : 'bg-white';
    }

    if (colorScale === 'concordance') {
      if (value >= 0.8) return 'bg-green-100 text-green-800';
      if (value >= 0.6) return 'bg-yellow-100 text-yellow-800';
      return 'bg-red-50 text-red-800';
    }

    if (colorScale === 'discordance') {
      if (value <= 0.25) return 'bg-green-100 text-green-800';
      if (value <= 0.5) return 'bg-yellow-100 text-yellow-800';
      return 'bg-red-50 text-red-800';
    }

    return 'bg-white';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 overflow-x-auto">
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border border-gray-300 bg-gray-50 p-2 text-center font-semibold">
              -
            </th>
            {colLabels.map((label, j) => (
              <th
                key={j}
                className="border border-gray-300 bg-blue-50 p-2 text-center font-semibold min-w-[60px]"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td className="border border-gray-300 bg-blue-50 p-2 text-center font-semibold">
                {rowLabels[i]}
              </td>
              {row.map((value, j) => (
                <td
                  key={j}
                  className={`border border-gray-300 p-2 text-center ${getCellColor(
                    value,
                    i === j
                  )}`}
                >
                  {typeof value === 'number' ? value.toFixed(3) : value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const SimpleTable: React.FC<{
  title: string;
  data: number[];
  labels: string[];
}> = ({ title, data, labels }) => (
  <div className="bg-white rounded-xl shadow-lg p-6">
    <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
    <table className="w-full border-collapse">
      <thead>
        <tr>
          {labels.map((label, j) => (
            <th
              key={j}
              className="border border-gray-300 bg-blue-50 p-2 text-center font-semibold"
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {data.map((value, j) => (
            <td key={j} className="border border-gray-300 p-2 text-center bg-green-50">
              {value.toFixed(3)}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  </div>
);

export const Results: React.FC<ResultsProps> = ({
  result,
  alternatives,
  criteriaNames,
}) => {
  return (
    <div className="space-y-6 mt-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Resultats ELECTRE I</h2>
        <div className="w-24 h-1 bg-blue-600 mx-auto rounded"></div>
      </div>

      <SimpleTable
        title="Poids Normalises"
        data={result.normalizedWeights}
        labels={criteriaNames}
      />

      <MatrixTable
        title="Matrice de Performance Normalisee"
        data={result.normalizedMatrix}
        rowLabels={alternatives}
        colLabels={criteriaNames}
      />

      <MatrixTable
        title="Matrice de Concordance"
        data={result.concordanceMatrix}
        rowLabels={alternatives}
        colLabels={alternatives}
        highlightDiagonal
        colorScale="concordance"
      />

      <MatrixTable
        title="Matrice de Discordance"
        data={result.discordanceMatrix}
        rowLabels={alternatives}
        colLabels={alternatives}
        highlightDiagonal
        colorScale="discordance"
      />

      <MatrixTable
        title="Matrice de Surclassement"
        data={result.surclassementMatrix}
        rowLabels={alternatives}
        colLabels={alternatives}
        highlightDiagonal
        colorScale="binary"
      />

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Graphe de Surclassement
        </h3>
        <SurclassementGraph
          surclassementMatrix={result.surclassementMatrix}
          alternatives={alternatives}
          kernel={result.kernel}
        />
      </div>

      <div className="bg-gradient-to-r from-green-500 to-teal-500 rounded-xl shadow-lg p-6 text-white">
        <h3 className="text-xl font-bold mb-3">Noyau de Surclassement</h3>
        <p className="text-lg mb-2">
          Le noyau contient les alternatives qui ne sont surclassees par aucune autre:
        </p>
        <div className="bg-white/20 rounded-lg p-4 inline-block">
          <span className="text-2xl font-bold">
            N = {'{'}
            {result.kernel.length > 0 ? result.kernel.join(', ') : 'Ensemble vide'}
            {'}'}
          </span>
        </div>
        {result.kernel.length > 0 && (
          <p className="mt-3 text-sm opacity-90">
            Ces alternatives representent les meilleures options selon la methode ELECTRE I.
          </p>
        )}
      </div>
    </div>
  );
};
