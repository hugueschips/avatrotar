# Les Gribouilleurs : commandes rapides
#   make run         ouvre le jeu (index.html) dans Brave Browser
#   make run-unique  ouvre le fichier unique Les-Gribouilleurs.html dans Brave
#   make build       reconstruit Les-Gribouilleurs.html
#   make test        lance les tests automatiques

NAVIGATEUR ?= Brave Browser
PYTHON ?= python3

.PHONY: run run-unique ouvrir build test

run:
	@$(MAKE) --no-print-directory ouvrir FICHIER=index.html

run-unique:
	@$(MAKE) --no-print-directory ouvrir FICHIER=Les-Gribouilleurs.html

ouvrir:
	@if [ "$$(uname)" = "Darwin" ]; then \
		open -a "$(NAVIGATEUR)" "$(CURDIR)/$(FICHIER)"; \
	elif command -v brave-browser >/dev/null 2>&1; then \
		brave-browser "$(CURDIR)/$(FICHIER)" >/dev/null 2>&1 & \
	else \
		echo "Brave introuvable : ouvrir $(FICHIER) à la main."; exit 1; \
	fi

build:
	$(PYTHON) outils/fichier_unique.py

test:
	$(PYTHON) outils/tester.py
