FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY bin/ ./bin/
COPY src/ ./src/
COPY SKILL.md README.md LICENSE SECURITY.md ./
RUN chown -R node:node /app
USER node
ENTRYPOINT ["node", "bin/ai-visibility-geo-audit.js", "mcp"]
