# Discordeux

Discordeux est une application de chat temps réel inspirée de Discord.  
Le projet permet aux utilisateurs de créer et rejoindre des serveurs, d’échanger des messages dans des channels, et de gérer des rôles avec des permissions précises.

## Stack technique

- **Backend** : NestJS
- **Frontend** : React
- **Base de données** : MongoDB

## Fonctionnalités

### Utilisateurs

- Inscription et connexion
- Changement de statut (online, offline, do not disturb)
- Visualisation des membres connectés
- Quitter un serveur (sauf Owner)

### Serveurs

- Création de serveur
- Suppression de serveur
- Rejoindre un serveur
- Quitter un serveur
- Gestion des membres
- Un seul **Owner** par serveur

### Rôles et permissions

Chaque serveur possède 3 rôles principaux :

#### Owner

- Toutes les permissions Admin
- Gestion des rôles (upgrade / downgrade)
- Transfert de propriété
- Suppression du serveur
- Ne peut pas quitter son propre serveur (s'il est owner et qu'il y'a d'autres personnes présentes)

#### Admin

- Toutes les permissions Member
- Création / suppression de channels
- Suppression des messages des autres membres
- Gestion partielle du serveur

#### Member

- Envoyer des messages
- Supprimer ses propres messages
- Voir les membres et leur statut
- Participer aux channels

### Channels & Messages

- Création de channels
- Suppression de channels
- Envoi de messages en temps réel
- Historique des messages
- Suppression de messages selon le rôle

---

## Temps réel

- Envoi et réception de messages en temps réel
- Mise à jour du statut utilisateur
- Indication des utilisateurs connectés
- Synchronisation instantanée des actions (messages, suppressions, rôles)

---

## Persistance des données

Toutes les données sont stockées dans **MongoDB** :

- Utilisateurs
- Serveurs
- Channels
- Messages
- Rôles et permissions
- Status

---

## Architecture

- Séparation claire entre :
  - Controllers
  - Services
  - Gateways
  - Base de données
- Permissions vérifiées côté serveur
- Architecture scalable et maintenable

---

## Lancer le projet

Après avoir copié le dépôt, lancez un terminal pour le Front, et un autre pour le Back. Si les deux ne sont pas lancé, vous ne pourrez pas bénéficier de Discordeux !!

### Backend

```bash
cd Backend
npm install
npm run start dev
```

### FrontEnd

```bash
cd Frontend
npm install
npm run start dev
```

<br>

**Amusez-vous bien sur Discordeux !**
