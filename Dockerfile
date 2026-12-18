FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_APP_NAME="Klara Architectural Goods"
ARG VITE_RECORD_COUNT=20000
ARG VITE_PAGE_SIZE=24
ARG VITE_MAX_PAGE_SIZE=96

ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_RECORD_COUNT=${VITE_RECORD_COUNT}
ENV VITE_PAGE_SIZE=${VITE_PAGE_SIZE}
ENV VITE_MAX_PAGE_SIZE=${VITE_MAX_PAGE_SIZE}

RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

RUN addgroup -g 10001 -S appgroup && adduser -u 10001 -S appuser -G appgroup

COPY --from=builder --chown=10001:10001 /app/dist ./dist
COPY --from=builder --chown=10001:10001 /app/scripts/serve.mjs ./scripts/serve.mjs

ENV NODE_ENV=production
ENV PORT=3000

USER 10001:10001

EXPOSE 3000

CMD ["node", "scripts/serve.mjs"]
