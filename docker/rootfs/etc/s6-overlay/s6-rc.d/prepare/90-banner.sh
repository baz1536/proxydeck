#!/command/with-contenv bash
# shellcheck shell=bash

set -e
set +x

# Quoted heredoc: the art's backslashes are printed as written
cat <<'BANNER'

-------------------------------------
 ___                  ___         _
| _ \_ _ _____ ___  _|   \ ___ __| |__
|  _/ '_/ _ \ \ / || | |) / -_) _| / /
|_| |_| \___/_\_\\_, |___/\___\__|_\_\
                 |__/
BANNER

echo "-------------------------------------
User:  $NPMUSER PUID:$PUID ID:$(id -u "$NPMUSER") GROUP:$(id -g "$NPMUSER")
Group: $NPMGROUP PGID:$PGID ID:$(get_group_id "$NPMGROUP")
-------------------------------------
"
