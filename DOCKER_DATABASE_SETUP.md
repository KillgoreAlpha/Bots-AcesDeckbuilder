# Docker Database Setup Guide

## Overview

This guide documents the automatic database configuration and seeding process in Docker containers.

---

## Configuration Summary

### Automatic Setup Features

When containers start, the following happens automatically:

1. ✅ **Database Connection Check** - Waits for MySQL to be ready
2. ✅ **Prisma Generation** - Generates Prisma Client if needed
3. ✅ **Database Migrations** - Applies schema to database
4. ✅ **Database Seeding** - Populates with card data from `database.xlsx`

---

## Docker Compose Files

### 1. `docker-compose.dev.yml` - Development

**Configuration:**
- `RUN_MIGRATIONS=true` - Automatically runs migrations
- `SEED_DATABASE=true` - Automatically seeds with card data
- `GENERATE_PRISMA=false` - Uses pre-built Prisma client

**Usage:**
```bash
# Start with auto-setup
docker-compose -f docker-compose.dev.yml up

# Or in detached mode
docker-compose -f docker-compose.dev.yml up -d

# Watch logs
docker-compose -f docker-compose.dev.yml logs -f app
```

**Expected Output:**
```
🚀 Starting Bots and Aces Deckbuilder...
⏳ Waiting for database connection...
✅ Database is available
⏭️  Skipping Prisma generation (already built in image)
🔄 Running database migrations...
✅ Migrations completed
🌱 Seeding database with card data...
✅ Database seeding completed
🎮 Starting application server...
```

### 2. `docker-compose.yml` - General Use

**Configuration:**
- `RUN_MIGRATIONS=true` - Automatically runs migrations
- `SEED_DATABASE=true` - Automatically seeds with card data
- `GENERATE_PRISMA=false` - Uses pre-built Prisma client

**Usage:**
```bash
# Start containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 3. `docker-compose.production.yml` - Production

**Configuration:**
- `RUN_MIGRATIONS=true` (default) - Runs migrations
- `SEED_DATABASE=false` (default) - Skips seeding in production
- `GENERATE_PRISMA=false` - Uses pre-built Prisma client

**Note:** Seeding disabled by default in production. Enable if needed:

```bash
# Enable seeding in production
SEED_DATABASE=true docker-compose -f docker-compose.production.yml up -d
```

---

## Environment Variables

### Database Configuration

All compose files support these environment variables:

#### Required for MySQL Connection
```env
DATABASE_URL=mysql://dbuser:dbpassword@db:3306/botsandaces
```

#### Optional MySQL Settings
```env
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=botsandaces
MYSQL_USER=dbuser
MYSQL_PASSWORD=dbpassword
```

#### Docker-Specific Controls
```env
# Run Prisma migrations on startup
RUN_MIGRATIONS=true

# Seed database with card data
SEED_DATABASE=true

# Generate Prisma client (usually false, built in image)
GENERATE_PRISMA=false

# Skip database wait check (for testing)
SKIP_DB_WAIT=false
```

---

## Database Seeding Process

### What Gets Seeded

The seeding process (`npm run seed`) reads `database.xlsx` and populates:

1. **Weapons** - All weapon cards
2. **Attacks** - All attack cards (standard and special)
3. **Sub-Systems** - All sub-system cards
4. **Skills** - All skill cards
5. **Terrain** - All terrain cards

### Seeding Statistics

Expected counts (from database.xlsx):
- Weapons: ~150 cards
- Attacks: ~100 cards
- Sub-Systems: ~80 cards
- Skills: ~250 cards
- Terrain: ~15 cards

**Total:** ~595 cards seeded

### Seed Script Location

- **Script:** `prisma/seed.js`
- **Data Source:** `database.xlsx`
- **Command:** `npm run seed`

---

## Startup Flow

### 1. Container Initialization
```
┌─────────────────────┐
│  Container Starts   │
└──────────┬──────────┘
           │
           v
┌─────────────────────┐
│  docker-entrypoint  │
│      .sh runs       │
└──────────┬──────────┘
```

### 2. Database Wait
```
           │
           v
┌─────────────────────┐
│  Wait for MySQL     │
│  (nc -z db:3306)    │
│  Max: 60 seconds    │
└──────────┬──────────┘
           │
           v
┌─────────────────────┐
│  MySQL Available    │
└──────────┬──────────┘
```

### 3. Migration & Seeding
```
           │
           v
┌─────────────────────┐
│  Run Migrations     │
│  (if enabled)       │
└──────────┬──────────┘
           │
           v
┌─────────────────────┐
│  Seed Database      │
│  (if enabled)       │
└──────────┬──────────┘
           │
           v
┌─────────────────────┐
│  Start App Server   │
│  (node server.js)   │
└─────────────────────┘
```

---

## Troubleshooting

### Issue: "Can't reach database server"

**Problem:** App can't connect to MySQL

**Solutions:**
1. Check database container is running:
   ```bash
   docker-compose ps
   ```

2. Check database health:
   ```bash
   docker-compose logs db
   ```

3. Verify DATABASE_URL:
   ```bash
   docker-compose config | grep DATABASE_URL
   ```

4. Ensure database container is healthy before app starts (docker-compose handles this automatically)

### Issue: "Seeding failed"

**Problem:** Database seeding errors

**Solutions:**
1. Check `database.xlsx` exists in project root

2. Manually run seeding:
   ```bash
   docker-compose exec app npm run seed
   ```

3. Check seed logs:
   ```bash
   docker-compose logs app | grep -i seed
   ```

4. Verify MySQL is accepting connections:
   ```bash
   docker-compose exec db mysql -u dbuser -pdbpassword botsandaces -e "SHOW TABLES;"
   ```

### Issue: "Migrations failed"

**Problem:** Prisma migrations won't apply

**Solutions:**
1. Reset database (CAUTION: destroys data):
   ```bash
   docker-compose down -v
   docker-compose up
   ```

2. Manually run migrations:
   ```bash
   docker-compose exec app npx prisma migrate deploy
   ```

3. Check migration status:
   ```bash
   docker-compose exec app npx prisma migrate status
   ```

### Issue: "Container keeps restarting"

**Problem:** App container repeatedly restarts

**Solutions:**
1. Check logs:
   ```bash
   docker-compose logs -f app
   ```

2. Disable auto-restart temporarily:
   ```yaml
   # In docker-compose file, change:
   restart: unless-stopped
   # to:
   restart: "no"
   ```

3. Check if healthcheck is failing:
   ```bash
   docker inspect bots-aces-app | grep -A 10 Health
   ```

---

## Manual Operations

### Run Migrations Manually
```bash
docker-compose exec app npx prisma migrate deploy
```

### Seed Database Manually
```bash
docker-compose exec app npm run seed
```

### Access MySQL CLI
```bash
docker-compose exec db mysql -u dbuser -pdbpassword botsandaces
```

### Check Database Tables
```bash
docker-compose exec db mysql -u dbuser -pdbpassword botsandaces -e "SHOW TABLES;"
```

### Count Seeded Cards
```bash
docker-compose exec db mysql -u dbuser -pdbpassword botsandaces -e "
SELECT 'Weapons' as Type, COUNT(*) as Count FROM Weapon
UNION ALL SELECT 'Attacks', COUNT(*) FROM Attack
UNION ALL SELECT 'SubSystems', COUNT(*) FROM SubSystem
UNION ALL SELECT 'Skills', COUNT(*) FROM Skill
UNION ALL SELECT 'Terrain', COUNT(*) FROM Terrain;
"
```

### Reset Database
```bash
# Stop containers and remove volumes
docker-compose down -v

# Start fresh
docker-compose up
```

---

## Production Considerations

### 1. Database Seeding

In production, seeding is **disabled by default** because:
- Production databases are usually pre-populated
- Seeding can be time-consuming on startup
- Prevents accidental data overwrite

Enable if needed:
```bash
SEED_DATABASE=true docker-compose -f docker-compose.production.yml up
```

### 2. Migration Strategy

Production migrations should be:
- **Tested** in staging first
- **Backed up** before applying
- **Monitored** during deployment

```bash
# Backup before migrations
docker-compose exec db mysqldump -u root -prootpassword botsandaces > backup.sql

# Apply migrations
docker-compose up
```

### 3. Zero-Downtime Deployments

For zero-downtime:
1. Run migrations in separate step
2. Deploy new app version
3. Health check ensures readiness

```bash
# Step 1: Migrations only
docker-compose run --rm app npx prisma migrate deploy

# Step 2: Deploy app
docker-compose up -d app
```

---

## Database Schema

### Generated by Prisma

Schema location: `prisma/schema.prisma`

Key models:
- `Weapon`
- `Attack`  
- `SubSystem`
- `Skill`
- `Terrain`
- `Deck`
- `DeckCard`
- `User`
- `DeckComment`
- `DeckLike`
- (and more)

---

## Verification

### After Container Startup

1. **Check containers are running:**
   ```bash
   docker-compose ps
   ```
   Expected: Both `app` and `db` show "healthy"

2. **Verify API responds:**
   ```bash
   curl http://localhost:3000/api/health
   ```
   Expected: `{"status":"ok","database":"connected"}`

3. **Check database has data:**
   ```bash
   docker-compose exec app npx prisma db seed --show-in-studio
   ```

4. **Count cards:**
   ```bash
   docker-compose exec db mysql -u dbuser -pdbpassword botsandaces -e "
   SELECT COUNT(*) as TotalCards FROM (
     SELECT id FROM Weapon
     UNION ALL SELECT id FROM Attack
     UNION ALL SELECT id FROM SubSystem
     UNION ALL SELECT id FROM Skill
     UNION ALL SELECT id FROM Terrain
   ) as AllCards;
   "
   ```
   Expected: ~595 total cards

---

## Best Practices

### Development
✅ Enable migrations and seeding
✅ Use docker-compose.dev.yml
✅ Reset database freely with `docker-compose down -v`
✅ Watch logs during development

### Staging
✅ Enable migrations
✅ Optionally enable seeding for testing
✅ Mirror production environment
✅ Test migration rollback procedures

### Production
✅ Run migrations in controlled manner
✅ Disable automatic seeding
✅ Backup before major changes
✅ Monitor health checks
✅ Use managed database services when possible

---

## Summary

| Environment | Migrations | Seeding | Purpose |
|-------------|------------|---------|---------|
| Development | ✅ Auto | ✅ Auto | Full auto-setup |
| Staging | ✅ Auto | ⚠️ Optional | Test migrations |
| Production | ✅ Controlled | ❌ Disabled | Controlled updates |

**All Docker compose files now automatically:**
- Wait for database
- Run migrations (if enabled)
- Seed database (if enabled)
- Start application server
- Report status via health checks

**No manual database setup required for development!**

---

## Files Modified

- ✅ `docker-compose.yml` - Added migration/seed flags
- ✅ `docker-compose.dev.yml` - Enabled auto-setup
- ✅ `docker-compose.production.yml` - Configured for production
- ✅ `docker-entrypoint.sh` - Already had proper flow

---

*Last Updated: January 4, 2026*  
*All containers configured for automatic database setup*
