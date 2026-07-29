# QuickShare - Envoi Rapide de Fichiers et Messages

Un site web moderne qui permet d'envoyer des fichiers accompagnés de messages en un clin d'œil via WhatsApp, SMS et Email.

## Fonctionnalités

### 📇 Gestion des Contacts
- **Base de données locale** : Stockage des contacts dans le navigateur (localStorage)
- **Ajout de contacts** : Formulaire pour ajouter manuellement des contacts
- **Import CSV** : Importation en masse de contacts au format CSV
- **Recherche** : Recherche rapide par nom, téléphone ou email
- **Suppression** : Gestion complète des contacts

### ✉️ Envoi de Messages
- **Multi-destinataires** : Sélectionnez plusieurs contacts à la fois
- **Messages personnalisés** : Rédigez votre message
- **Fichiers joints** : Glissez-déposez ou sélectionnez des fichiers
- **Trois méthodes d'envoi** :
  - 🟢 WhatsApp (via l'API WhatsApp)
  - 🔵 SMS (via l'application SMS du device)
  - 🔴 Email (via le client mail par défaut)

### 📜 Historique
- Suivi de tous les envois effectués
- Date et heure de chaque envoi
- Méthode d'envoi utilisée
- Possibilité d'effacer l'historique

## Installation

Aucune installation requise ! Il s'agit d'une application web statique.

1. Ouvrez simplement `index.html` dans votre navigateur
2. Ou hébergez les fichiers sur un serveur web

## Structure des Fichiers

```
/workspace/
├── index.html      # Page principale
├── styles.css      # Feuille de style
├── app.js          # Logique JavaScript
└── README.md       # Documentation
```

## Format d'Import CSV

Pour importer des contacts, utilisez le format suivant :
```
Nom,Téléphone,Email
Jean Dupont,+33612345678,jean@email.com
Marie Martin,+33698765432,marie@email.com
```

## Technologies Utilisées

- HTML5
- CSS3 (avec Flexbox et Grid)
- JavaScript (Vanilla ES6+)
- Font Awesome (icônes)
- LocalStorage (persistance des données)

## Notes Importantes

⚠️ **Limitations techniques :**
- L'envoi de fichiers n'est pas direct : le site ouvre l'application appropriée (WhatsApp, SMS, Email) avec le message pré-rempli. L'utilisateur doit ensuite joindre manuellement le fichier dans l'application.
- Pour WhatsApp : nécessite que WhatsApp soit installé sur l'appareil
- Pour SMS : fonctionne mieux sur mobile
- Pour Email : ouvre le client mail par défaut

## Améliorations Possibles

- Intégration avec un backend pour l'envoi réel de fichiers
- API WhatsApp Business pour l'envoi automatique
- Service d'envoi d'emails SMTP
- Authentification utilisateur
- Synchronisation cloud des contacts

## Licence

Libre d'utilisation pour vos projets personnels et commerciaux.
