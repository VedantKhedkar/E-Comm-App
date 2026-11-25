# BharatEcommerce — Self-Hosted PostgreSQL VPS Migration Guide

This guide outlines the operational runbook for migrating the BharatEcommerce database from Neon Serverless PostgreSQL (development/staging) to an independent, self-hosted PostgreSQL instance on a Virtual Private Server (VPS e.g. Ubuntu 24.04 on Hetzner, AWS EC2, DigitalOcean, or Linode).

---

## 1. Portability Guarantees
The Prisma schema for BharatEcommerce is designed with strict PostgreSQL portability:
- **No Neon-Specific Extensions:** No Neon branching APIs, custom Neon endpoints, or proprietary functions are used.
- **Pure PostgreSQL Primitives:** Standard relational tables, foreign keys, indexes, enums, UUID primary keys, and JSONB fields.
- **Portability:** Any PostgreSQL 15, 16, or 17 instance can run the exact schema without any modification.

---

## 2. Pre-Migration Checklist

1. **VPS Provisioning:**
   - OS: Ubuntu 22.04 LTS or 24.04 LTS
   - Specifications: Minimum 2 vCPUs, 4GB RAM, NVMe SSD storage.
   - Install PostgreSQL:
     ```bash
     sudo apt update && sudo apt install -y postgresql postgresql-contrib
     ```
2. **Database & User Setup:**
   ```sql
   sudo -u postgres psql
   CREATE USER bharat_admin WITH PASSWORD 'YOUR_STRONG_SECURE_PASSWORD';
   CREATE DATABASE bharatecommerce_prod OWNER bharat_admin;
   GRANT ALL PRIVILEGES ON DATABASE bharatecommerce_prod TO bharat_admin;
   \c bharatecommerce_prod
   GRANT ALL ON SCHEMA public TO bharat_admin;
   ```
3. **Firewall & SSL Hardening:**
   - Restrict port 5432 to API server IP addresses via `ufw` or cloud security groups.
   - Enforce TLS/SSL connections in `postgresql.conf` and `pg_hba.conf`.

---

## 3. Database Dump & Restore Runbook

### Step 1: Dump from Neon
Use standard `pg_dump` targeting the Neon direct connection URL:
```bash
pg_dump "DIRECT_URL_FROM_NEON" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file=bharatecommerce_neon_backup.dump
```

### Step 2: Restore to Self-Hosted VPS
Transfer the dump file to the VPS (or run `pg_restore` remotely over SSL):
```bash
# Upload dump file
scp bharatecommerce_neon_backup.dump user@your-vps-ip:/tmp/

# Restore on VPS
sudo -u postgres pg_restore \
  --dbname=bharatecommerce_prod \
  --no-owner \
  --no-privileges \
  --verbose \
  /tmp/bharatecommerce_neon_backup.dump
```

### Step 3: Run Post-Restore Verification
Connect with `psql` and verify row counts across key tables:
```sql
SELECT 'users' AS table_name, count(*) FROM users
UNION ALL
SELECT 'products', count(*) FROM products
UNION ALL
SELECT 'orders', count(*) FROM orders
UNION ALL
SELECT 'categories', count(*) FROM categories;
```

---

## 4. Environment Configuration Updates (`.env`)

On your API server, update `apps/api/.env`:

```env
# In self-hosted PostgreSQL without pgBouncer, both URLs can point to the same host:
DATABASE_URL="postgresql://bharat_admin:YOUR_STRONG_SECURE_PASSWORD@your-vps-ip:5432/bharatecommerce_prod?sslmode=require"
DIRECT_URL="postgresql://bharat_admin:YOUR_STRONG_SECURE_PASSWORD@your-vps-ip:5432/bharatecommerce_prod?sslmode=require"
```

*(Optional: If you set up PgBouncer on your VPS for connection pooling, set `DATABASE_URL` to the PgBouncer port e.g. 6432, and keep `DIRECT_URL` on port 5432).*

---

## 5. Automated Daily Backup Strategy (VPS Cron)

Set up automated daily compressed backups with a 14-day retention cycle:

1. Create backup script `/usr/local/bin/backup-bharat-db.sh`:
   ```bash
   #!/bin/bash
   BACKUP_DIR="/var/backups/postgres"
   DATE=$(date +%Y%m%d_%H%M%S)
   mkdir -p "$BACKUP_DIR"

   pg_dump -U bharat_admin -h 127.0.0.1 -Fc bharatecommerce_prod > "$BACKUP_DIR/bharat_prod_$DATE.dump"
   find "$BACKUP_DIR" -type f -name "*.dump" -mtime +14 -delete
   ```
2. Schedule daily execution via root crontab at 02:00 AM:
   ```cron
   0 2 * * * /usr/local/bin/backup-bharat-db.sh >> /var/log/db_backup.log 2>&1
   ```
3. Sync dump archives to off-site S3-compatible cloud object storage (e.g. AWS S3, Cloudflare R2, Backblaze B2) using `rclone` or AWS CLI.
