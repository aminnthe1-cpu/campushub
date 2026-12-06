# CampusHub Mini
Annonces et événements : Nginx, Node.js/Express, MySQL.

## Lancer (Docker requis)
    cp .env.example .env      # puis changer les mots de passe
    docker compose up -d --build
Ouvrir http://ADRESSE:8085

Arrêter : `docker compose down` (les données restent dans le volume).
