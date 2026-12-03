# NOTE: written but NOT executed in the authoring sandbox (no Docker daemon available there).
FROM node:20-bookworm-slim
WORKDIR /app
ENV SENTRYCLI_SKIP_DOWNLOAD=1 CI=true
RUN corepack enable
COPY . .
RUN yarn install && cp -n .env.example .env \
 && sed -i "s/^ACCEPT_LICENSE=false.*/ACCEPT_LICENSE=true/" .env \
 && (cd packages/server && yarn build) && (cd packages/client && yarn build)
EXPOSE 9000 9001
CMD ["bash","/app/docker-entrypoint.sh"]
