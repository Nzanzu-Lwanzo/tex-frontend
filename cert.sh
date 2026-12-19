mkdir certs

# $1 => pass the host (eg : 10.187.103.162)

mkcert \
  -key-file certs/key.pem \
  -cert-file certs/cert.pem \
  $1 localhost 127.0.0.1