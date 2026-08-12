# NunitoMeteo

Dashboard météo interactif realizé en HTML, CSS et JavaScript vanilla.

## Aperçu

<table>
  <tr>
    <td align="center"><strong>Desktop</strong></td>
    <td align="center"><strong>Mobile</strong></td>
  </tr>
  <tr>
    <td><img src="./images/preview-desktop.png" alt="Aperçu desktop" width="100%"></td>
    <td><img src="./images/preview-mobile.png" alt="Aperçu mobile" width="100%"></td>
  </tr>
</table>

## Fonctionnalités

- **Météo actuelle** : température, ressenti, humidité, vent, pression
- **Prévisions** : 5 jours + détail demain
- **Recherche** : moteur de ville avec gestion d'erreurs
- **Historique** : 5 dernières villes recherchées (tags cliquables)
- **Météo passée** : consultation de la météo historique depuis 1940
- **Responsive** : adapté mobile, tablette et desktop
- **Accessibilité** : ARIA, navigation clavier, contrastes élevés

## Installation

```bash
git clone https://github.com/Flammeduciel/NunitoMeteo.git
cd NunitoMeteo
```

Ouvrir `index.html` dans un navigateur.

> Aucune clé API requise. Open-Meteo est gratuit et open source.

## Structure

```
NunitoMeteo/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── images/
│   ├── preview-desktop.png
│   └── preview-mobile.png
└── README.md
```

## API

| Endpoint | Usage |
|----------|-------|
| [Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Conversion nom → coordonnées |
| [Forecast](https://open-meteo.com/en/docs) | Météo actuelle et prévisions |
| [Historical](https://open-meteo.com/en/docs/historical-weather-api) | Données passées depuis 1940 |

## Stack

- **HTML5** sémantique
- **CSS3** (Grid, custom properties, clamp)
- **JavaScript** vanilla (ES6+)
- **Nunito** (Google Fonts)

## License

MIT
