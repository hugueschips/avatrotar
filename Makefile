# Les Gribouilleurs : commandes rapides
#   make run         ouvre le jeu (index.html) en plein écran dans Brave Browser
#   make run-unique  pareil avec le fichier unique Les-Gribouilleurs.html
#   make build       reconstruit Les-Gribouilleurs.html
#   make test        lance les tests automatiques
#
# Le jeu s'ouvre dans une fenêtre Brave à part (son propre profil, rangé dans
# ~/.gribouilleurs-brave) : sans barre d'adresse ni onglets, en plein écran,
# même si Brave est déjà ouvert. Réglages et dessins de l'Atelier y sont gardés.
# Pour sortir du plein écran : Ctrl+Cmd+F. Pour quitter : Cmd+Q.

NAVIGATEUR ?= Brave Browser
PROFIL ?= $(HOME)/.gribouilleurs-brave
PYTHON ?= python3
OPTIONS = --user-data-dir="$(PROFIL)" --start-fullscreen --no-first-run \
	--no-default-browser-check --app="file://$(CURDIR)/$(FICHIER)"

.PHONY: run run-unique ouvrir build test

run:
	@$(MAKE) --no-print-directory ouvrir FICHIER=index.html

run-unique:
	@$(MAKE) --no-print-directory ouvrir FICHIER=Les-Gribouilleurs.html

ouvrir:
	@if [ "$$(uname)" = "Darwin" ]; then \
		open -na "$(NAVIGATEUR)" --args $(OPTIONS); \
	elif command -v brave-browser >/dev/null 2>&1; then \
		brave-browser $(OPTIONS) >/dev/null 2>&1 & \
	else \
		echo "Brave introuvable : ouvrir $(FICHIER) à la main."; exit 1; \
	fi

build:
	$(PYTHON) outils/fichier_unique.py

test:
	$(PYTHON) outils/tester.py

# comme run, sans aucune limite de temps
.PHONY: run-force
run-force:
	@$(MAKE) --no-print-directory ouvrir FICHIER="index.html?force"
