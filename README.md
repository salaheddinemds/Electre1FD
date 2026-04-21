# ELECTRE I Decision Support App

<p align="center">
	A modern web application to solve multicriteria decision-making problems using the ELECTRE I method.
</p>

<p align="center">
	<a href="https://react.dev"><img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white"></a>
	<a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white"></a>
	<a href="https://vitejs.dev"><img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white"></a>
	<a href="https://tailwindcss.com"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white"></a>
</p>

## Overview

This project helps users model alternatives and criteria, then compute all core ELECTRE I outputs:

- Normalized performance matrix (or direct pre-normalized input mode)
- Concordance matrix
- Discordance matrix
- Outranking matrix
- Outranking graph
- Kernel (non-outranked alternatives)

The interface is designed for teaching, analysis, and practical decision support.

## Main Features

- Dynamic number of alternatives and criteria
- Criterion direction support: Max and Min
- Weight handling with two modes:
	- Standard mode: weights are normalized internally
	- Pre-normalized mode: user provides already normalized matrix and direct weights
- Validation in pre-normalized mode:
	- Sum of weights must be less than or equal to 1 (with floating-point tolerance)
- Adjustable thresholds:
	- Concordance threshold
	- Discordance threshold
- Visual and tabular outputs for interpretation

## Pre-normalized Mode

When the option Pre-normalized matrix is enabled:

- The app uses your matrix values as-is
- The app uses the weights exactly as entered
- The app enforces weight sum <= 1

This is useful when your matrix is already prepared externally.

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React icons

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/salaheddinemds/Electre1FD.git
cd Electre1FD/project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run in development

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

### 5. Preview production build

```bash
npm run preview
```

## Usage Workflow

1. Set the number of alternatives and criteria.
2. Fill the performance matrix.
3. Enter criterion weights and directions.
4. Optionally enable pre-normalized mode if your matrix is already normalized.
5. Set concordance and discordance thresholds.
6. Run calculation and analyze matrices, graph, and kernel.

## ELECTRE I Logic (Implemented)

- Concordance index C(a, b): sum of weights for criteria where a is at least as good as b.
- Discordance index D(a, b): normalized maximum disadvantage of a versus b.
- Outranking condition:
	- C(a, b) >= concordance threshold
	- D(a, b) <= discordance threshold

## Project Structure

```text
project/
	src/
		components/
			Graph.tsx
			MatrixInput.tsx
			Results.tsx
		utils/
			electre.ts
		App.tsx
		main.tsx
```

## Scripts

- npm run dev: start dev server
- npm run build: build project
- npm run preview: preview production build
- npm run lint: run eslint
- npm run typecheck: run TypeScript checks

## Roadmap Ideas

- Export results to PDF/Excel
- Save and load scenarios
- Sensitivity analysis for thresholds and weights
- ELECTRE II/III extensions

## License

All rights reserved by MENDAS and ZENNAKI.
