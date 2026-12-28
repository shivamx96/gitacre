# gitacre website

This static site serves as the Gitacre project archive. Its Past releases link goes directly to the GitHub release history, which includes prereleases.

Preview it locally from the repository root:

```sh
python3 -m http.server 8089 --bind 127.0.0.1 --directory website
```

Then open <http://127.0.0.1:8089>.

## Docker

Build and run the production container from the repository root:

```sh
docker build --tag gitacre-website:local website
docker run --rm --read-only --tmpfs /tmp --publish 8080:8080 gitacre-website:local
```

Then open <http://localhost:8080>. The container runs NGINX as an unprivileged user, exposes a health check at `/healthz`, and serves only the static website assets.

Alternatively, use Compose from the website directory:

```sh
cd website
docker compose up --build
```

Set `PORT` if port 8080 is already in use, for example `PORT=18080 docker compose up --build`.
