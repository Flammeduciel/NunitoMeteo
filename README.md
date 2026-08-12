# DataDash

Dashboard météo interactif utilisant l'API Open-Meteo.

## Fonctionnalités

- Affichage de la météo actuelle (température, ressenti, humidité, vent)
- Description météo en français avec icônes emoji
- Heures de lever et coucher du soleil
- Layout responsive avec CSS Grid
- Recherche de ville (Niveau 2)
- Prévisions sur 5 jours (Niveau 3)
- Historique des recherches (Niveau 3)

## Installation

1. Cloner le repository
2. Ouvrir `index.html` dans un navigateur

> Pas de clé API requise ! Open-Meteo est gratuit et open source.

## Structure

```
DataDash/
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
```

## API Utilisée

- [Open-Meteo](https://open-meteo.com) - API météo gratuite sans clé
  - Geocoding : conversion nom de ville → coordinates
  - Forecast : météo actuelle et prévisions
