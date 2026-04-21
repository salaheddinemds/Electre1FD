# Electre1FD

Implementation of the **ELECTRE I** (ELimination Et Choix Traduisant la REalité) multi-criteria decision-making (MCDM) method.

## Overview
ELECTRE I is an outranking method used to compare alternatives evaluated on multiple criteria. It builds a *concordance* (agreement) and *discordance* (veto) analysis to determine whether one alternative can be said to outrank another.

This repository contains a practical implementation intended for:
- experimenting with ELECTRE I on small/medium decision problems,
- learning the mechanics of concordance/discordance,
- serving as a base to extend toward other ELECTRE family methods.

## Features
- Compute **concordance matrix**
- Compute **discordance matrix**
- Build **outranking (dominance) relation** based on thresholds
- Example-ready structure (easy to plug in your own decision matrix)

## Quick start
### Prerequisites
- A recent Python 3.x environment

### Installation
Clone the repo:

```bash
git clone https://github.com/salaheddinemds/Electre1FD.git
cd Electre1FD
```

Install dependencies (if any):

```bash
pip install -r requirements.txt
```

### Running
If the project has an entry script, run it (adapt to your file name):

```bash
python main.py
```

## Usage (conceptual)
You typically provide:
- a set of **alternatives** (A1..An)
- a set of **criteria** (C1..Cm)
- a **decision matrix** of scores
- **weights** for criteria
- thresholds (e.g., concordance threshold, discordance/veto threshold)

The program then:
1. normalizes/compares alternatives per criterion,
2. computes concordance & discordance indices,
3. determines the outranking relation.

## Project structure
> Update this section to match the actual files in the repo.

Typical layout:
- `main.py` — example runner / entry point
- `electre/` — core ELECTRE I logic
- `data/` — sample decision matrices

## Example
> Add a worked example here (alternatives, criteria, weights, thresholds) to showcase expected input/output.

## Contributing
Contributions are welcome.
- Open an issue to discuss changes
- Submit a pull request with a clear description

## License
Add a license file (e.g., MIT, Apache-2.0) and mention it here.