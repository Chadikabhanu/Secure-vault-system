#!/bin/sh

# 1. Start Hardhat node in the background
# We bind to 0.0.0.0 so the host machine can see it
echo "Starting local Hardhat node..."
npx hardhat node --hostname 0.0.0.0 &

# 2. Wait for the node to initialize
echo "Waiting 5 seconds for node to start..."
sleep 5

# 3. Deploy contracts to the local node
echo "Deploying contracts..."
npx hardhat run scripts/deploy.js --network localhost

# 4. Keep the container running so you can interact with it
echo "System ready! RPC available at http://localhost:8545"
tail -f /dev/null