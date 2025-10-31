# 🐳 Guide Docker pour BookNest API

## 📋 Table des matières
- [Architecture Docker](#architecture-docker)
- [Fichiers Docker](#fichiers-docker)
- [Volumes Persistants](#volumes-persistants)
- [Commandes Docker](#commandes-docker)
- [Configuration](#configuration)

---

## 🏗️ Architecture Docker

Le projet utilise **Docker Compose** avec deux services principaux :

```
┌─────────────────────────────────────────┐
│           Docker Compose                │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────┐    ┌──────────────┐  │
│  │   Service    │    │   Service    │  │
│  │     APP      │───▶│    MONGO     │  │
│  │  (NestJS)    │    │  (MongoDB)   │  │
│  │  Port: 3000  │    │  Port: 27017 │  │
│  └──────────────┘    └──────────────┘  │
│         │                    │          │
│         ▼                    ▼          │
│  ┌──────────────┐    ┌──────────────┐  │
│  │   Volume     │    │   Volume     │  │
│  │   Uploads    │    │  MongoDB     │  │
│  └──────────────┘    └──────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## 📁 Fichiers Docker

### 1. **Dockerfile** (Multi-stage build)

```dockerfile
# Stage 1: Build - Compile TypeScript to JavaScript
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production - Image optimisée
FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
RUN mkdir -p /app/uploads/profiles
EXPOSE 3000
CMD ["node", "dist/main"]
```

**Avantages :**
- ✅ Image finale légère (seulement les dépendances de production)
- ✅ Build séparé de l'exécution
- ✅ Sécurité améliorée

### 2. **docker-compose.yml**

Définit deux services avec leurs configurations :

#### **Service MongoDB (`mongo`)**
- Image : `mongo:7.0`
- Port : `27017`
- Authentification : admin/admin123
- Volumes : Données et configuration persistantes
- Healthcheck : Vérifie que MongoDB est prêt

#### **Service Application (`app`)**
- Build depuis le Dockerfile
- Port : `3000`
- Dépend de MongoDB (attend qu'il soit sain)
- Variables d'environnement configurées
- Volume pour les images uploadées

### 3. **.dockerignore**

Exclut les fichiers inutiles du build Docker :
- `node_modules/` (réinstallés dans le container)
- `dist/` (rebuild dans le container)
- `.env` (configuration via docker-compose)
- Fichiers de test et documentation

---

## 💾 Volumes Persistants

### **Volume 1 : `mongodb_data`**
```yaml
mongodb_data:
  driver: local
  name: booknest_mongodb_data
```
- **Contenu :** Base de données MongoDB
- **Chemin :** `/data/db` dans le container
- **Persistance :** Les données survivent aux redémarrages

### **Volume 2 : `mongodb_config`**
```yaml
mongodb_config:
  driver: local
  name: booknest_mongodb_config
```
- **Contenu :** Configuration MongoDB
- **Chemin :** `/data/configdb` dans le container

### **Volume 3 : `uploads_data`**
```yaml
uploads_data:
  driver: local
  name: booknest_uploads
```
- **Contenu :** Images de profil des utilisateurs
- **Chemin :** `/app/uploads` dans le container
- **Accès :** Via `http://localhost:3000/uploads/profiles/...`

---

## 🚀 Commandes Docker

### **Démarrer l'application**
```bash
# Construction et démarrage des services
docker-compose up --build

# En mode détaché (background)
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Voir les logs d'un service spécifique
docker-compose logs -f app
docker-compose logs -f mongo
```

### **Arrêter l'application**
```bash
# Arrêter les services
docker-compose down

# Arrêter et supprimer les volumes (⚠️ perte de données)
docker-compose down -v
```

### **Gestion des containers**
```bash
# Lister les containers
docker-compose ps

# Redémarrer un service
docker-compose restart app

# Reconstruire l'image
docker-compose build app

# Accéder au shell d'un container
docker-compose exec app sh
docker-compose exec mongo mongosh
```

### **Gestion des volumes**
```bash
# Lister les volumes
docker volume ls

# Inspecter un volume
docker volume inspect booknest_uploads

# Supprimer un volume spécifique (⚠️ perte de données)
docker volume rm booknest_uploads
```

---

## ⚙️ Configuration

### **Variables d'environnement**

Les variables sont définies dans `docker-compose.yml` :

```yaml
environment:
  MONGODB_URI: mongodb://admin:admin123@mongo:27017/booknest?authSource=admin
  JWT_SECRET: your-super-secret-jwt-key-change-this-in-production
  JWT_EXPIRATION: 1d
  PORT: 3000
  NODE_ENV: production
```

**⚠️ Important pour la production :**
- Changez `JWT_SECRET` par une clé sécurisée
- Changez les credentials MongoDB (`admin:admin123`)
- Utilisez Docker secrets pour les données sensibles

### **Accès à l'application**

Une fois démarrée :
- **API :** http://localhost:3000
- **Swagger UI :** http://localhost:3000/api
- **MongoDB :** mongodb://admin:admin123@localhost:27017/booknest

### **Seed de l'admin**

Après le premier démarrage, injectez l'admin :
```bash
docker-compose exec app node scripts/seed-admin.js
```

---

## 🔍 Vérification

### **Santé des services**
```bash
# Vérifier le statut
docker-compose ps

# Devrait afficher :
# booknest-app    ... Up (healthy)
# booknest-mongodb ... Up (healthy)
```

### **Test de l'API**
```bash
# Test de connexion
curl http://localhost:3000

# Login admin
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"admin123"}'
```

---

## 📊 Résumé des Ports

| Service    | Port interne | Port exposé | Description          |
|------------|--------------|-------------|----------------------|
| app        | 3000         | 3000        | API NestJS           |
| mongo      | 27017        | 27017       | Base de données      |

---

## 🎯 Points Clés

✅ **Multi-stage build** - Image optimisée pour la production  
✅ **Deux services** - Application et base de données séparées  
✅ **Volumes persistants** - Données et images conservées  
✅ **Healthcheck** - MongoDB vérifié avant le démarrage de l'app  
✅ **Network isolé** - Communication sécurisée entre services  
✅ **Variables d'environnement** - Configuration centralisée  
✅ **.dockerignore** - Build rapide et image légère  

---

## 📝 Notes

- Les volumes Docker sont nommés pour faciliter leur gestion
- Le healthcheck garantit que MongoDB est prêt avant le démarrage de l'app
- Le délai de 10 secondes (`sleep 10`) assure une initialisation propre
- Les images sont accessibles même après redémarrage grâce au volume

