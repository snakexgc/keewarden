#!/usr/bin/env bash

echo "Running post-create-command.sh"

# Load configuration (use .env.example as fallback for defaults)
if [ -f ".devcontainer/common/.env" ]; then
    source .devcontainer/common/.env
else
    source .devcontainer/common/.env.example
fi

# Configure git safe directory
git config --global --add safe.directory /workspace

# Fix ownership of anonymous volume mount points (created as root by Docker)
sudo chown node:node /workspace/node_modules

if [ "$RUN_NPM_CI" = "yes" ]; then
    # Install npm dependencies
    echo "Running npm ci..."
    npm ci
fi

echo "post-create-command.sh completed"
