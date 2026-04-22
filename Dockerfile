FROM node:20-slim

# install chromium here, as root, before anything else
RUN apt-get update && apt-get install -y \
  chromium \
  --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

ENV CI=true
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV VITE_API_URL=/api

RUN npm install -g pnpm

WORKDIR /app
COPY . .

RUN pnpm install
RUN cd frontend && pnpm install && pnpm run build
RUN cd backend && pnpm install && pnpm prisma generate && pnpm run build

CMD ["node", "backend/dist/backend/src/config/server.js"]