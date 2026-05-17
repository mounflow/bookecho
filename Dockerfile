FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json .
RUN npm install --omit=dev

# Copy source
COPY database.js server.js seed.js ./
COPY app/ ./app/

EXPOSE 8000
CMD ["node", "server.js"]
