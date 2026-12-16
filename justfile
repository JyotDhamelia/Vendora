set dotenv-load := true
set windows-shell := ["powershell.exe", "-NoLogo", "-Command"]

default:
    @just --list

install:
    npm install --legacy-peer-deps

dev:
    npm run dev

build:
    npm run build

lint:
    npm run lint

typecheck:
    npm run typecheck

format:
    npm run format

format-check:
    npm run format-check
