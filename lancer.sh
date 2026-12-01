#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -d "node_modules" ]; then
  echo "Installation des dépendances npm..."
  npm install
fi

echo "Démarrage de CARNET — Art & Peinture sur http://localhost:3000 ..."
npm run dev
