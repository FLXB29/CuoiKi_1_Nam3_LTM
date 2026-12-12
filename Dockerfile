# Một Dockerfile cho cả hệ thống, chia ba tầng:
#   web   : build giao diện
#   app   : ảnh chung cho gateway, auth, room, problem (mỗi container chạy một lệnh khác nhau)
#   judge : thêm trình biên dịch và một tài khoản quyền thấp để chạy code của người dùng

FROM node:24-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build

FROM node:24-alpine AS app
ENV NODE_ENV=production
WORKDIR /app/services
COPY services/package.json services/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY services/ ./
COPY --from=web /web/dist /app/web/dist
USER node
CMD ["node", "gateway/index.mjs"]

FROM app AS judge
USER root
RUN apk add --no-cache python3 g++ openjdk21-jdk \
    && adduser -D -H -u 2000 runner
# Judge chạy bằng root chỉ để hạ quyền tiến trình con xuống tài khoản runner (uid 2000).
ENV RUNNER_UID=2000 RUNNER_GID=2000
CMD ["node", "judge/index.mjs"]
