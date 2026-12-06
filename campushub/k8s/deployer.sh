#!/bin/bash
# Usage (sans sudo) : bash k8s/deployer.sh
set -e
cd "$(dirname "$0")/.."
read -rsp "Mot de passe base de données : " DB; echo
read -rsp "Mot de passe root MySQL : " ROOT; echo
read -rsp "Mot de passe administrateur du site : " ADMIN; echo

minikube start --driver=docker
docker build -t campushub-backend:v1 ./backend
docker build -t campushub-frontend:v1 ./frontend
minikube image load campushub-backend:v1
minikube image load campushub-frontend:v1

kubectl get namespace campushub >/dev/null 2>&1 || kubectl create namespace campushub
# Les secrets existants sont conservés : MySQL garde ses mots de passe d'origine
kubectl get secret campushub-secret -n campushub >/dev/null 2>&1 || \
  kubectl create secret generic campushub-secret -n campushub \
    --from-literal=db-password="$DB" --from-literal=root-password="$ROOT" --from-literal=admin-password="$ADMIN"
kubectl get configmap mysql-init -n campushub >/dev/null 2>&1 || \
  kubectl create configmap mysql-init -n campushub --from-file=database/init.sql

kubectl apply -f k8s/mysql.yaml
kubectl rollout status deployment/mysql -n campushub --timeout=300s
kubectl apply -f k8s/backend.yaml -f k8s/frontend.yaml
kubectl rollout status deployment/backend -n campushub
kubectl rollout status deployment/frontend -n campushub
echo "Adresse du site :"
minikube service frontend -n campushub --url
