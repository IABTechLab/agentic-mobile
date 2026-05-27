# Build Agentic Mobile server for production (HTTP mode)
FROM node:20-alpine AS base
WORKDIR /app

COPY server/package.json server/tsconfig.json ./
COPY server/src ./src
COPY server/scripts ./scripts
COPY server/migrations ./migrations
COPY registry ./registry

RUN npm install --quiet
RUN npm run build

EXPOSE 3000
ENV PORT=3000
CMD ["node", "dist/http-server.js"]
