SET NAMES utf8mb4;
CREATE TABLE annonces (id INT AUTO_INCREMENT PRIMARY KEY, titre VARCHAR(100), description VARCHAR(255));
CREATE TABLE evenements (id INT AUTO_INCREMENT PRIMARY KEY, titre VARCHAR(100), description VARCHAR(255));
INSERT INTO annonces (titre, description) VALUES
 ('Examens', 'Le calendrier des examens sera affiché ici.'),
 ('Bibliothèque', 'Exemple : nouveaux horaires de la bibliothèque.');
INSERT INTO evenements (titre, description) VALUES
 ('Journée Cloud', 'Exemple : atelier Docker et Kubernetes.'),
 ('Club informatique', 'Exemple : réunion de bienvenue.');
