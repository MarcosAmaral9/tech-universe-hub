#!/usr/bin/env bash
# Envia dist/ para a Hostinger por FTPS com lftp.
# Usado pelo GitHub Actions (.github/workflows/deploy-hostinger.yml).
#
# Variáveis:
#   FTP_SERVER     host ou IP (prefixo ftp://, barra final e espaços são removidos)
#   FTP_USERNAME   usuário FTP
#   LFTP_PASSWORD  senha FTP (lida pelo lftp via --env-password; nunca vai para o log)
#   FTP_DIR        opcional: pasta de destino; por padrão é detectada (public_html ou a raiz da conta)
#   LOCAL_DIR      opcional: pasta local (padrão: dist)
#   FTP_TLS        opcional: "off" só para testes locais; padrão é TLS obrigatório
#   FTP_ATTEMPTS   opcional: tentativas (padrão: 3)
set -euo pipefail

: "${FTP_SERVER:?Defina o segredo HOSTINGER_FTP_SERVER}"
: "${FTP_USERNAME:?Defina o segredo HOSTINGER_FTP_USERNAME}"
: "${LFTP_PASSWORD:?Defina o segredo HOSTINGER_FTP_PASSWORD}"
export LFTP_PASSWORD

LOCAL_DIR="${LOCAL_DIR:-dist}"
ATTEMPTS="${FTP_ATTEMPTS:-3}"

if [ ! -f "$LOCAL_DIR/index.html" ]; then
  echo "::error::$LOCAL_DIR/index.html não existe; nada foi enviado."
  exit 1
fi

# Normaliza o endereço: sem espaços, sem esquema, sem caminho.
server="$(printf '%s' "$FTP_SERVER" | tr -d '[:space:]')"
server="${server#*://}"
server="${server%%/*}"
port="21"
case "$server" in
  *:*) port="${server##*:}"; server="${server%%:*}" ;;
esac
user="$(printf '%s' "$FTP_USERNAME" | tr -d '\r\n')"

if [ "${FTP_TLS:-on}" = "off" ]; then
  tls="set ftp:ssl-allow false"
else
  # TLS explícito obrigatório, inclusive no canal de dados.
  # verify-certificate false: a Hostinger usa certificado compartilhado no FTP.
  tls="set ftp:ssl-allow true; set ftp:ssl-force true; set ftp:ssl-protect-data true; set ftp:ssl-protect-list true; set ssl:verify-certificate false"
fi

settings="set cmd:fail-exit true; $tls; set ftp:passive-mode true; set net:timeout 30; set net:max-retries 5; set net:reconnect-interval-base 5; set net:reconnect-interval-multiplier 1; set xfer:clobber true"

run_lftp() {
  lftp --env-password -p "$port" -u "$user" -e "$settings; $1; bye" "$server"
}

echo "Conectando ao servidor FTP…"
if ! listing="$(run_lftp "cls -1")"; then
  echo "::error::Não foi possível conectar ou entrar no FTP. Confira HOSTINGER_FTP_SERVER, HOSTINGER_FTP_USERNAME e HOSTINGER_FTP_PASSWORD."
  exit 1
fi

target="${FTP_DIR:-}"
if [ -z "$target" ]; then
  if printf '%s\n' "$listing" | grep -Eq '^public_html/?$'; then
    target="public_html"
  elif printf '%s\n' "$listing" | grep -Eq '^domains/?$'; then
    echo "::error::A conta FTP abre na pasta inicial da hospedagem, sem public_html. Defina a variável HOSTINGER_FTP_DIR (ex.: domains/viciocode.com/public_html)."
    exit 1
  else
    # Conta FTP criada já dentro de public_html.
    target="."
  fi
fi
echo "Pasta de destino: $target"

# --only-newer: numa nova tentativa, o que já subiu é pulado (o horário remoto é mais novo).
# Sem --delete: nada é apagado no servidor. api.php e cache/ nunca são tocados.
opts="--reverse --only-newer --no-perms \
  -x '(^|/)api\.php\$' -x '(^|/)cache/' -x '(^|/)\.git' -x '(^|/)node_modules/'"
mirror="mirror $opts --parallel=3 --verbose=1 '$LOCAL_DIR' '$target'"

# Conferência: lista o que ainda faltaria enviar (arquivo ausente, mais antigo ou com tamanho diferente).
pending_file="$(mktemp)"
trap 'rm -f "$pending_file"' EXIT
pending() {
  : > "$pending_file"
  run_lftp "mirror $opts --script='$pending_file' '$LOCAL_DIR' '$target'" || return 2
  grep -Ec '^(get|put) ' "$pending_file" || true
}

# Reenvia só os itens pendentes com curl (também por TLS), numa única conexão.
repair() {
  local cfg base scheme_opts
  cfg="$(mktemp)"; chmod 600 "$cfg"
  case "$target" in
    .) base="" ;;
    /*) base="%2F${target#/}/" ;;
    *) base="${target%/}/" ;;
  esac
  if [ "${FTP_TLS:-on}" = "off" ]; then scheme_opts=""; else scheme_opts=$'ssl-reqd\ninsecure'; fi
  LOCAL_DIR="$LOCAL_DIR" FTP_USER="$user" BASE="ftp://$server:$port/$base" OPTS="$scheme_opts" \
  python3 - "$pending_file" > "$cfg" <<'PY'
import os, sys, urllib.parse
esc = lambda v: v.replace("\\", "\\\\").replace('"', '\\"')
root = os.path.abspath(os.environ["LOCAL_DIR"])
print('user = "%s"' % esc(os.environ["FTP_USER"] + ":" + os.environ["LFTP_PASSWORD"]))
for opt in ["silent", "show-error", "ftp-create-dirs", "retry = 3", "connect-timeout = 30"] + os.environ["OPTS"].split():
    print(opt)
for line in open(sys.argv[1]):
    if not line.startswith(("get ", "put ")) or " file:" not in line:
        continue
    local = urllib.parse.unquote(line.rstrip("\n").split(" file:", 1)[1])
    rel = os.path.relpath(local, root)
    if rel.startswith(".."):
        continue
    print('upload-file = "%s"' % esc(local))
    print('url = "%s"' % esc(os.environ["BASE"] + urllib.parse.quote(rel)))
PY
  local rc=0
  curl -K "$cfg" || rc=$?
  rm -f "$cfg"
  return "$rc"
}

attempt=1
while :; do
  echo "Envio: tentativa $attempt de $ATTEMPTS"
  run_lftp "$mirror" || echo "::warning::A conexão caiu durante o envio."
  if left="$(pending)"; then
    if [ "$left" != "0" ]; then
      echo "Conferência: $left arquivo(s) incompleto(s); reenviando só eles."
      repair || echo "::warning::O reenvio dos pendentes não terminou."
      left="$(pending)" || left="?"
    fi
    if [ "$left" = "0" ]; then
      echo "✅ Envio concluído e conferido: todos os arquivos estão completos no servidor."
      exit 0
    fi
    echo "::warning::Ainda há $left arquivo(s) pendente(s)."
  fi
  if [ "$attempt" -ge "$ATTEMPTS" ]; then
    echo "::error::O envio por FTP não foi concluído após $ATTEMPTS tentativas."
    exit 1
  fi
  attempt=$((attempt + 1))
  sleep "${FTP_RETRY_WAIT:-15}"
done
