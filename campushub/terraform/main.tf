terraform {
  required_providers {
    proxmox = { source = "bpg/proxmox" }
  }
}

variable "endpoint" { type = string } # ex. https://192.168.1.10:8006/
variable "password" {
  type      = string
  sensitive = true
}
variable "node" {
  type    = string
  default = "pve1"
}

provider "proxmox" {
  endpoint = var.endpoint
  username = "root@pam"
  password = var.password
  insecure = true # certificat auto-signé, laboratoire uniquement
}

# Petite VM vide : CPU, RAM, disque et réseau
resource "proxmox_virtual_environment_vm" "demo" {
  name      = "vm-terraform"
  node_name = var.node
  started   = false

  cpu { cores = 1 }
  memory { dedicated = 512 }
  disk {
    datastore_id = "local-lvm"
    interface    = "scsi0"
    size         = 4
  }
  network_device { bridge = "vmbr0" }
}
