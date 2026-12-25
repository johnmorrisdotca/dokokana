#!/bin/sh
# Fetches the two public lists the comparison uses, into compare/data (not committed).
set -e
cd "$(dirname "$0")"
mkdir -p data
[ -f data/athletes-raw.json ] || python3 -I fetch.py data/athletes-raw.json
[ -f data/others-raw.json ] || python3 -I fetch.py data/others-raw.json others
[ -f data/JMnedict.xml.gz ] || curl -fsSL -A "name-search-comparison/0.1" -o data/JMnedict.xml.gz http://ftp.edrdg.org/pub/Nihongo/JMnedict.xml.gz
