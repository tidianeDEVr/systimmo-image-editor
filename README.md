```text
 ____  __   __ ____  _____ ___ __  __ __  __  ___
/ ___| \ \ / /| __ )| ____|_ _|  \/  |  \/  |/ _ \
\___ \  \ V / |  _ \|  _|  | || |\/| | |\/| | | | |
 ___) |  | |  | |_) | |___ | || |  | | |  | | |_| |
|____/   |_|  |____/|_____|___|_|  |_|_|  |_|\___/
```

SYSTIMMO IMAGE EDITOR
=====================

Editeur d images publicitaires base sur Fabric.js + Vite.

---

## Fonctionnalites

- Canvas avec formats predefinis et templates
- Ajout de texte, formes et images
- Background verrouillable + zone de securite
- Remplissages solid/gradient + image dans les formes
- Guides d alignement + magnetisme
- Filtres image (luminosite, contraste, saturation)
- Duplication, undo/redo, export PNG

## Demarrage rapide

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

## Raccourcis

- Ctrl/Cmd + Z : undo
- Ctrl/Cmd + Shift + Z : redo
- Ctrl/Cmd + Y : redo
- Ctrl/Cmd + D : dupliquer
- Ctrl/Cmd + C / V : copier / coller
- Ctrl/Cmd + [ / ] : ordre des calques
- Delete / Backspace : supprimer
- Ctrl/Cmd + A : tout selectionner
- Space (maintenir) : deplacement canvas

## Structure

```text
src/
  main.js
  style.css
  data/
    templates.json
index.html
```

## Notes

- Projet front-end 100% client, aucune API requise.
- Export en PNG, resultat optimises pour les formats pubs.
