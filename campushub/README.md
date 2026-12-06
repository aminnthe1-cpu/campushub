# CampusHub
Portail de campus : annonces, événements, demandes administratives avec code de suivi, administration.
Architecture : Nginx -> API Node.js/Express -> MySQL.

    cp .env.example .env      # puis changer les 3 mots de passe
    docker compose up -d --build
Ouvrir http://ADRESSE:8085

Limite : HTTP sans chiffrement, à utiliser seulement en réseau local pour la démonstration.
