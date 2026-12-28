FROM node:22-alpine
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY app.js server.js new-course.html ./
COPY models/ models/
COPY routes/ routes/

USER node
EXPOSE 5000
CMD ["node", "server.js"]
