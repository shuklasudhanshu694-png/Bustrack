# 1) Install dependencies
npm install

# 2) Set up env
cp .env.example .env
# Edit .env → replace JWT_SECRET with:
#   openssl rand -hex 32

# 3) Start Postgres
docker compose up -d

# 4) Create schema + seed demo data
npx prisma migrate dev --name init
npm run db:seed

# 5) Start dev server (custom Node server with Socket.IO)
npm run dev
