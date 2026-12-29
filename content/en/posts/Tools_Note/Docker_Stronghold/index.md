---
categories:
# - Mathematics
# - Programming
# - Phase Field
- Others
tags:
- Docker
- Server
title: "Hosting Stronghold Protocol in Your Browser with Docker!"
description: "Missing Stronghold already…"
date: 2026-10-07T12:50:22+08:00
image: /images/安洁莉娜.jpg
imageObjectPosition: center 10%
math: true
hidden: false
comments: true
---

*Some friends in my group chat asked me to host the [browser version of Stronghold Protocol](https://github.com/sganggs/Stronghold-Protocol) on my little VPS. I thought I’d jot down the steps while I was at it.*

*The header is [StarSigilArt](https://www.pixiv.net/en/users/15122716)’s [Angelina the Wishbearer](https://www.pixiv.net/en/artworks/148972500) on Pixiv. I’ve used the watermarked version here. You can get the clean one on the artist’s [Patreon](https://www.patreon.com/cw/StarCatSF). For music, here’s an Arknights classic, [Radiant](https://www.bilibili.com/video/BV1QU4y1u7D7/) (the link goes to Bilibili). Have a blast on the battlefield!*

{{<music auto="https://music.163.com/#/song?id=1890402858" loop="none">}}

---

## Missing Stronghold Already?!

*Arknights* is an anime tower defense game and one of the mobile games I stuck with the longest (though I quit ages ago). One of its most popular modes is *Stronghold Protocol*, a multiplayer auto battler along the lines of Hearthstone Battlegrounds. It hadn’t even come out when I quit. But my friends play it nonstop, sing its praises in the group chat, and have let me watch over their shoulders, so even I know a thing or two about it.

Sadly, Stronghold is a limited-time event. You only get a few weeks to play it. Some of my friends get so desperate that they hop over to the Japanese server to play Stronghold (and other modes, like the roguelike). That only buys you so much time, though. What’s a player to do? Enter [Stronghold-Protocol](https://github.com/sganggs/Stronghold-Protocol), a lovely open-source project that lets you play together online in a browser. Its memory footprint is small enough for even a tiny VPS.

Here’s how I got it running on mine.

## Let’s Use Docker!

According to `README.md` and `docs/DEPLOY.md`, all you need to do is download and unpack a release, then launch the service with Docker or Node. My server only gets a few dozen KB/s from GitHub Releases, so I usually download the archive on my PC and upload it to the server. The main reason I skipped building from source was the artwork. The downloader tries GitHub first and falls back to jsDelivr on failure. Unfortunately, the GitHub connection usually *succeeds* and then crawls along… I’d sooner take the assets bundled with the release.

I already had Docker and Docker Compose up and running for other services. If you need to install them, see the [official documentation](https://docs.docker.com/get-started/get-docker/).

### Download the Release

You can click the download link in your browser or use `wget` or `curl`. I like `wget` because it needs no extra flags. I’m using v0.2.0, the latest release at the time of writing.

```sh
wget https://github.com/sganggs/Stronghold-Protocol/releases/download/v0.2.0/Stronghold-Protocol-v0.2.0.zip
```

If you’re partial to `curl`, try this.

```sh
curl -LO https://github.com/sganggs/Stronghold-Protocol/releases/download/v0.2.0/Stronghold-Protocol-v0.2.0.zip
```

The `-L` flag tells `curl` to follow redirects so you actually get the file. The `-O` flag keeps the filename from the URL. To pick your own name, use `-o <name>` instead.

### Unpack and Deploy with Docker

Once you have the archive, extract it in place.

```sh
unzip Stronghold-Protocol-v0.2.0.zip
```

(You *do* have `unzip` on your server, right…?) This gives you a directory called `Stronghold-Protocol` with everything you need for Docker. First build the image, then start the container.

```sh
docker build -t stronghold-protocol .
docker run -d --name stronghold -p 3000:3000 --restart unless-stopped -v "$PWD/public/assets:/app/public/assets:ro" stronghold-protocol
```

That’s it! I like using `docker compose`, so I put the details from those two commands into a `compose.yml` file.

```yaml
services:
  stronghold:
    build:
      context: .
    image: stronghold-protocol
    container_name: stronghold
    ports:
      - "3000:3000"
    restart: unless-stopped
    volumes:
      - ./public/assets:/app/public/asstes:ro
```

Now `docker compose up -d` reads `compose.yml`, builds the image from the local `Dockerfile`, and starts the container. If all goes well, the service should be listening on port `3000`. For a local installation, open `http://localhost:3000` in your browser to see the result. You can also check the logs with `docker compose logs`.

On my server, I’d prefer to keep this service off a port as **well known** as `3000`. Docker lets you map a port inside the container to a different one on the host. That’s exactly what the `ports` section of `compose.yml` does. To serve the game on `<port>`, change that section as follows.

``` yaml
ports:
  - "<port>:3000"
```

Remember to open your chosen port in the server firewall.

### Set Up an Nginx Reverse Proxy

At this point you can reach the game by including the port number in the address. That works, but it feels a little odd. Who wants to type in a port number just to play a game?! I wanted a nice URL with a *reverse proxy* forwarding requests to the service. I run Nginx, so here’s what I did.

First, write an Nginx configuration file. The project even provides a template.

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}
server {
    listen 443 ssl;
    listen [::]:443 ssl;

    server_name <game.example.com>;

    ssl_certificate     /etc/letsencrypt/live/<example.com>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<example.com>/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:<port>;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;

        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 1h;      # Long-lived WebSocket connections
    }
}
```

Replace `<game.example.com>` and `<port>` with your own domain and port. The paths for `ssl_certificate` and `ssl_certificate_key` assume the default Let’s Encrypt certificate locations. Change them if yours live elsewhere. I haven’t tried this configuration without a certificate. Maybe just stick with the port number in that case. Port numbers aren’t *that* bad…

On my system, Nginx keeps site configurations in `/etc/nginx/sites-available`. I saved mine there as `stronghold` and ran `ln -s /etc/nginx/sites-available/stronghold /etc/nginx/sites-enabled/` to enable it with a symlink. That makes things easier to manage. Run `nginx -t` to check the configuration before restarting Nginx to load it. I use systemd, so `systemctl restart nginx` does the trick. From now on, the address under `server_name` takes you straight to the game.

## Time for an Update!

The project is under active development, with a release every day or two. As the group’s resident support desk, yours truly has to keep up so everyone can get their hands on the latest Stronghold.

Updating boils down to rebuilding the image and starting a new container. Here are the commands I use.

```sh
docker compose stop
docker compose down
docker image rm stronghold-protocol
```

The first line stops the running container, the second removes it, and the third removes the old image. Now extract the new archive into the same directory. As long as you didn’t delete the whole directory, your `compose.yml` should still be there. Run `docker compose up -d` from that directory to rebuild and launch. Remember to remove the old image first! Otherwise `docker compose up` can reuse the existing image, which our Compose file tags as `latest`. You could give the image a version tag by adding `image: stronghold-protocol:v0.2.0` to `compose.yml`. Would changing the tag every time save me the trouble of removing the old image? I haven’t tried it yet.

Version v0.2.0 also offers a *lite* package. I wonder if I’ll be able to update by unpacking it over the existing installation. That would be handy, though I suspect changes to the artwork or voice lines would still call for a full package.

## One Last Thing

I don’t actually play Stronghold myself. I put it on my server partly so my friends could have fun, partly to give my little VPS something more to do. Hosting just a NAS and a music service felt a bit dull.

I’ll keep the address to myself. I’m afraid my poor VPS might come under attack… Maybe the project will add a password prompt someday. Or could I do that with Nginx? A question for another day. Even after deploying this with Docker, I’m still shaky on the commands and can’t write a Dockerfile myself. Once I know my way around it, maybe I can work out incremental updates. For now, this will do.

Have fun, everyone! I hope this post helped you figure out how to host the game (though it’s so simple you probably didn’t need me). As always, stay healthy (I’ve caught a cold, sob) and enjoy the holiday (even if today’s the last day already?)
