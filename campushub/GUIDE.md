# Guide : couvrir les 10 parties du TP Proxmox
Cocher et faire une capture après chaque partie. Aucune de ces manipulations n'a été testée par l'assistant.

## Mémoire (PC de 19,8 Go) : travailler en deux laboratoires, jamais en même temps
- Labo A (application) : Proxmox-CampusHub 12 Go + VM Ubuntu 8 Go.
- Labo B (cluster) : 3 nouveaux Proxmox pve1, pve2, pve3 : 4 Go, 2 vCPU, VT-x/EPT, 40 Go + 20 Go (2e disque pour ZFS).
  IP fixes différentes, même réseau VMware. Les nœuds qui rejoignent un cluster ne doivent contenir aucune VM.

## Labo A
- [ ] 1 Installation : capture de l'interface :8006 et de l'IP.
- [ ] 2 VM : création de la VM Ubuntu, onglet Hardware.
- [ ] 3 Réseau : montrer vmbr0 (System > Network). VLAN : cocher "VLAN aware" sur le bridge, Apply,
      puis tag 10 sur DEUX petites VMs de test avec IP fixes du même sous-réseau : elles se pinguent ;
      changer le tag d'une seule : le ping échoue. Ne pas taguer la VM CampusHub.
- [ ] 6 Snapshot : VM > Snapshots > Take Snapshot, créer un fichier, Rollback.
      Backup : VM > Backup > Backup now (stockage local), puis Restore avec un NOUVEL ID.
      Ne pas démarrer l'original et la copie en même temps sur le réseau.

## Labo B (utiliser une très petite VM, par exemple Tiny Core, 512 Mo)
- [ ] 4 Cluster : pve1 > Datacenter > Cluster > Create Cluster, puis Join Information.
      pve2 et pve3 > Join Cluster. Vérifier : `pvecm status`.
- [ ] 7 ZFS : sur CHAQUE nœud, Disks > ZFS > Create, nom ST1, 2e disque.
      Ajouter le stockage une fois ; sur les autres nœuds décocher "Add Storage".
      Vérifier que ST1 est disponible sur les 3 nœuds. Créer la VM sur ST1.
- [ ] 9 Migration : VM démarrée > Migrate > autre nœud. Montrer la console avant et après.
- [ ] 5 HA : VM > Replication vers les deux autres nœuds (chaque minute), attendre OK.
      Datacenter > HA > Add la VM. Éteindre brutalement dans VMware le nœud qui l'héberge.
      Attendre quelques minutes : la VM redémarre ailleurs. Les dernières données non répliquées peuvent être perdues.
- [ ] 10 Terraform : installer Terraform (developer.hashicorp.com/terraform/install), puis
      `cd terraform && terraform init && terraform plan && terraform apply`.
      Saisir l'adresse et le mot de passe quand ils sont demandés. Vérifier la VM, puis `terraform destroy`.
- [ ] 8 TrueNAS iSCSI (à faire en dernier) : la mémoire sera juste. TrueNAS demande environ 8 Go :
      retirer HA, éteindre proprement les VMs et pve3 (garder le quorum : 2 nœuds sur 3).
      TrueNAS avec un disque système et un disque de données : créer un pool, un zvol, puis un partage iSCSI.
      Proxmox : Datacenter > Storage > Add > iSCSI (IP + target), puis LVM au-dessus du LUN, cocher Shared.
      Créer une VM dessus et la migrer.

## Déploiement automatique (facultatif, dans la VM Ubuntu, avec Docker Compose et non Kubernetes)
Créer .env, vérifier que `docker compose up -d --build` marche sans sudo, puis `crontab -e` :

    */2 * * * * bash /home/UTILISATEUR/campushub/campushub/scripts/auto-deploy.sh >> /home/UTILISATEUR/deploy.log 2>&1
