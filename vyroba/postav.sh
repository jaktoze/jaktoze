#!/bin/bash
# Postaví lekci ze skriptu a zkontroluje ji: bash vyroba/postav.sh <id>
# Skript lekce je vyroba/pomucky/<id>.py. Pořadí je důležité: skript lekce přepíše náčrtky, videa i opravené zdroje, proto se vracejí po něm.
cd "$(dirname "$0")/.."; export JAKTOZE=$PWD; P=vyroba/pomucky; mkdir -p prace
python3 $P/$1.py && python3 $P/nacrty.py && python3 $P/kam.py && python3 $P/videa_a_blizka.py && python3 $P/opravy_zdroju.py || exit 1
python3 vyroba/hledani.py >/dev/null
python3 vyroba/kontrola.py $1; python3 vyroba/slova.py $1; python3 vyroba/opakovani.py $1; python3 vyroba/kontrola_sceny.py $1
