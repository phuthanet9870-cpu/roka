#!/bin/bash
export PATH=/opt/node20/node_modules/node/bin:/opt/node22/bin:/usr/local/bin:/usr/bin:/bin CI=1
# stop only the game server (cwd packages/server), keep the hub
for pid in $(pgrep -f "dist/main.js"); do
  if [ "$(readlink /proc/$pid/cwd)" = "/home/user/roka/packages/server" ]; then kill $pid; fi
done
sleep 2
cd /home/user/roka/packages/server && (nohup yarn start > /path/to/logs/r-server.log 2>&1 &)
sleep 12
