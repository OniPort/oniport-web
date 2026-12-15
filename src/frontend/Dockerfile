# Stage 1: Build Vite React application
FROM node:20-alpine AS builder

WORKDIR /build

# Copy dependency manifests from frontend/app/
COPY app/package.json app/package-lock.json ./
RUN npm ci

# Copy application source (excluding .env and node_modules via .dockerignore)
COPY app/ ./

# Build static production assets
RUN npm run build


# Stage 2: Hardened non-root NGINX runtime
FROM nginx:1.27-alpine

# Remove default NGINX config and copy custom hardened config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built static assets from builder stage
COPY --from=builder /build/dist /usr/share/nginx/html

# Ensure www-data user/group exists and owns runtime directories (non-root execution)
RUN set -x \
    && addgroup -g 82 -S www-data 2>/dev/null || true \
    && adduser -u 82 -D -S -G www-data www-data 2>/dev/null || true \
    && mkdir -p /var/cache/nginx /var/run /var/log/nginx /tmp/nginx \
    && chown -R www-data:www-data /usr/share/nginx/html /var/cache/nginx /var/run /var/log/nginx /tmp/nginx /etc/nginx/conf.d \
    && sed -i 's|^pid\s*/run/nginx.pid;|pid /tmp/nginx/nginx.pid;|g' /etc/nginx/nginx.conf \
    && sed -i '/^user\s/d' /etc/nginx/nginx.conf

# Runtime entrypoint: injects API_BASE_URL into /config.js safely if provided at runtime
RUN printf '%s\n' \
  '#!/bin/sh' \
  'set -eu' \
  'CONFIG_FILE="/usr/share/nginx/html/config.js"' \
  'SAFE_API_URL="${API_BASE_URL:-/api/v1}"' \
  'ESCAPED_URL=$(printf "%s" "$SAFE_API_URL" | sed "s/\\\\/\\\\\\\\/g; s/\"/\\\\\"/g")' \
  'cat > "$CONFIG_FILE" <<JS' \
  'window.__ONIPORT_CONFIG__ = Object.freeze({' \
  '  API_BASE_URL: "${ESCAPED_URL}"' \
  '});' \
  'JS' \
  > /docker-entrypoint.d/40-oniport-runtime-config.sh \
  && chmod 755 /docker-entrypoint.d/40-oniport-runtime-config.sh

USER www-data

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/config.js >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]