# GeldTrack — common commands. Everything runs through local npm scripts (no global tools).
.PHONY: install dev test lint typecheck build start migrate migrate-down

install:        ## Install all workspace dependencies
	npm install

dev:            ## API (tsx watch, :3000) + Angular dev server (:4200, proxies /api and /health)
	npm run dev

test:           ## Vitest in apps/api and apps/web
	npm test

lint:           ## ESLint (incl. context import boundaries) + Prettier check
	npm run lint

typecheck:      ## tsc --noEmit in both workspaces
	npm run typecheck

build:          ## Build web, then api
	npm run build

start:          ## Run the built API (serves the built web app)
	npm start

migrate:        ## Apply pending migrations to DATABASE_URL
	npm run migrate

migrate-down:   ## Revert all migrations on DATABASE_URL
	npm run migrate:down
