# FROM node:20-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm install --omit=dev
# COPY src ./src
# COPY db ./db
# EXPOSE 5000
# CMD ["npm", "start"]



# FROM node:20-alpine

# WORKDIR /app

# # Install tools required to compile bcrypt if its prebuilt binary is unavailable
# RUN apk add --no-cache python3 make g++

# COPY package*.json ./

# RUN npm install --omit=dev

# COPY src ./src
# COPY db ./db

# EXPOSE 5000

# CMD ["npm", "start"]



FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm install --omit=dev

COPY src ./src
COPY db ./db

EXPOSE 5000

CMD ["npm", "start"]




