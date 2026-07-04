FROM node:22-alpine AS dependencies
WORKDIR /app
COPY packages/dashboard/package*.json packages/dashboard/
COPY packages/engine/package*.json packages/engine/
RUN npm ci --prefix packages/dashboard && npm ci --prefix packages/engine

FROM dependencies AS build
COPY . .
RUN npm run build --prefix packages/dashboard

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/packages/dashboard/.next packages/dashboard/.next
COPY --from=build /app/packages/dashboard/public packages/dashboard/public
COPY --from=build /app/packages/dashboard/package*.json packages/dashboard/
COPY --from=build /app/packages/dashboard/node_modules packages/dashboard/node_modules
COPY --from=build /app/packages/engine packages/engine
EXPOSE 3000
CMD ["npm", "run", "start", "--prefix", "packages/dashboard"]
