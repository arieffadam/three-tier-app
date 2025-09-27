FROM node:20-alpine
WORKDIR /app

# Copy deps first
COPY package*.json ./
RUN npm ci --omit=dev

# Copy prisma BEFORE generating the client
COPY prisma ./prisma
RUN npx prisma generate

# Copy the app code
COPY src ./src

ENV PORT=3000
EXPOSE 3000
CMD ["node", "src/index.js"]
