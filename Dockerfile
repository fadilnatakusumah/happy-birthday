FROM node:18-alpine
WORKDIR /usr/src/app

# Install pnpm and dependencies
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Expose port and set the default command
EXPOSE 3000
CMD ["pnpm", "dev"]
