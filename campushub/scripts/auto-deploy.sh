#!/bin/bash
# Redéploie avec Docker Compose seulement si GitHub contient un nouveau commit
set -e
cd "$(dirname "$0")/.."
git fetch -q
[ "$(git rev-parse HEAD)" = "$(git rev-parse '@{u}')" ] && exit 0
git pull --ff-only -q
docker compose up -d --build
