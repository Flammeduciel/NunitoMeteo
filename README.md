# DataDash

Dashboard météo interactif utilisant l'API OpenWeatherMap.

## Fonctionnalités

- Affichage de la météo actuelle (température, description, humidité, vent)
- Icône météo dynamique
- Layout responsive avec CSS Grid
- Heures de lever et coucher du soleil

## Installation

1. Cloner le repository
2. Obtenir une clé API gratuite sur [OpenWeatherMap](https://openweathermap.org/api)
3. Remplacer `VOTRE_CLE_API_ICI` dans `js/app.js` par votre clé
4. Ouvrir `index.html` dans un navigateur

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

- [OpenWeatherMap API](https://openweathermap.org/api) - Endpoint: `weather`
