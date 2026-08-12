# NunitoMeteo

Dashboard météo interactif utilisant l'API Open-Meteo.

## Aperçu

<table>
  <tr>
    <td><img src="./images/preview-desktop.png" alt="Aperçu desktop" width="100%"></td>
    <td><img src="./images/preview-mobile.png" alt="Aperçu mobile" width="100%"></td>
  </tr>
</table>

## Fonctionnalités

- Affichage de la météo actuelle (température, ressenti, humidité, vent)
- Description météo en français avec icônes emoji
- Heures de lever et coucher du soleil
- Layout responsive avec CSS Grid
- Recherche de ville
- Prévisions sur 5 jours
- Historique des recherches (5 dernières villes)
- Gestion d'erreurs

## Installation

1. Cloner le repository
2. Ouvrir `index.html` dans un navigateur

> Pas de clé API requise ! Open-Meteo est gratuit et open source.

## Structure

```
NunitoMeteo/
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

## Design

- Police : Nunito
- Palette : Vert lime (#b2eb06) + Bleu foncé (#070f36)
- Style : Ombres 3D, border-radius 16px
