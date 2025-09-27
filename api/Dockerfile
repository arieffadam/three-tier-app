FROM node:20-bookworm-slim
WORKDIR /app

# deps for Prisma engines + healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl ca-certificates curl && \
    rm -rf /var/lib/apt/lists/*

# Install deps
COPY package*.json ./
RUN npm ci --omit=dev

# Copy Prisma and generate client INSIDE the image
COPY prisma ./prisma
RUN npx prisma generate

# Copy app code
COPY src ./src

ENV PORT=3000
EXPOSE 3000
CMD ["node", "src/index.js"]
