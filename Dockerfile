FROM node:22-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV QUIZ_DATA_DIR=/app/data

# Copy server and static web assets (no external runtime dependencies required)
COPY package.json ./
COPY server.js ./
COPY index.html dashboard.html multiplication.html addition.html duel.html ./
COPY style.css shared.js app.js addition.js manifest.json sw.js ./
COPY icons ./icons

RUN mkdir -p /app/data

EXPOSE 3000

VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
