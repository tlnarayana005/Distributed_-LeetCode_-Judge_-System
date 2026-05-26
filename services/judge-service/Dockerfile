FROM node:20-alpine
RUN apk add --no-cache bash g++ make python3 openjdk17-jdk nodejs npm docker-cli
WORKDIR /usr/src/app
COPY package.json package-lock.json* ./
RUN npm install --production
COPY . .
RUN npm run build
EXPOSE 4600
CMD ["npm", "start"]
