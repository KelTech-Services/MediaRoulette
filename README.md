# MediaRoulette

<p align="center">
  <img src="static/img/logo.png" alt="MediaRoulette Logo" width="200">
</p>

<p align="center">
  <strong>MediaRoulette for Plex - Can't decide what to watch? Let MediaRoulette pick for you!</strong>
</p>

<p align="center">
  <a href="https://discord.gg/hHvgWNnegq"><img src="https://img.shields.io/badge/Discord-Join%20Server-5865F2?logo=discord&logoColor=white" alt="Discord"></a>
  <a href="https://github.com/KelTech-Services/MediaRoulette/releases"><img src="https://img.shields.io/github/v/release/KelTech-Services/MediaRoulette?color=green" alt="Release"></a>
</p>

<p align="center">
  A web app that randomly selects from your <strong>Movies, TV Shows, or both</strong> based on your preferences.<br>
  Great for large libraries where scrolling becomes overwhelming.
</p>

---

## What’s new in v2.0

MediaRoulette picks a movie or show from your Plex libraries. On desktop, the filters sit beside your pick. On a phone, open **Filters** when you need them and leave them closed when you just want to **Spin**.

- Choose movies, TV shows, or both. Narrow the selection by genre, content rating, minimum score, keyword, release date, or unwatched status.
- Get one pick or select **Show 3 results**. Use **Spin again** for another round.
- Open a title in Plex, save it to your MediaRoulette watchlist, or revisit recent picks.
- Export your watchlist as JSON or CSV. Switch between dark and light themes from the header.

## Screenshots

### Picker

![MediaRoulette Picker with TV filters and a recommendation for Red Oaks](screenshots/Picker.png)

### Watchlist

![MediaRoulette Watchlist with posters for Snowpiercer and Falling Skies](screenshots/Watchlist.png)

### Settings

![Server, library and theme preferences with sample libraries](screenshots/Settings.png)

## Upgrading from v1

Keep your existing `/app/data` mount and `SECRET_KEY`. Back up the data directory before updating, then pull the new image and recreate the container using your existing deployment method. No data migration is required for the redesign. Do not replace a bind mount with a new empty volume.

For an existing Compose installation, run these commands from the directory containing your Compose file:

```bash
docker compose pull
docker compose up -d
```

## Quick start

You need a Plex account with access to a Plex Media Server. Choose **one** of the following installation methods. The image supports Linux on AMD64 and ARM64. Use `ghcr.io/keltech-services/mediaroulette:2.0` to pin this release instead of following `latest`.

Generate a random session signing key locally and store it securely. Reuse it when recreating the container.

```bash
export SECRET_KEY="$(python3 -c 'import secrets; print(secrets.token_hex(32))')"
```

### Docker Run

```bash
docker run -d \
  --name mediaroulette \
  -p 5000:5000 \
  -v mediaroulette-data:/app/data \
  -e SECRET_KEY="${SECRET_KEY:?Set SECRET_KEY first}" \
  --restart unless-stopped \
  ghcr.io/keltech-services/mediaroulette:latest
```

### Docker Compose

Save this example as `compose.yaml`. Set `SECRET_KEY` in your shell or a private `.env` file alongside it. Do not commit this file with secrets.

```yaml
services:
  mediaroulette:
    image: ghcr.io/keltech-services/mediaroulette:latest
    container_name: mediaroulette
    ports:
      - "5000:5000"
    volumes:
      - mediaroulette-data:/app/data
    environment:
      SECRET_KEY: "${SECRET_KEY:?Set SECRET_KEY first}"
    restart: unless-stopped

volumes:
  mediaroulette-data:
```

```bash
docker compose up -d
```

Open [http://localhost:5000](http://localhost:5000) on the Docker host. From another device, use the host’s address instead of localhost. Keep the app on a trusted network or behind an authenticated HTTPS proxy.

## First run

1. Create your local admin account. Only skip local sign-in if a separate authentication proxy protects every route, including direct access to the container.
2. Select **Sign in with Plex** and enter the displayed code at [plex.tv/link](https://plex.tv/link). If it expires, choose **Refresh code**.
3. In **Settings**, select your server and one or more movie or TV libraries. Leave a category empty to exclude it. Select **Save settings**.
4. In **Picker**, select **Spin**. Choose **Watch in Plex** to open a title or **Add to watchlist** to save it in MediaRoulette. This list is separate from Plex’s own watchlist.

## History and filters

- **View history** shows recent picks when **Save recent picks** is enabled in Settings. Up to 20 are kept.
- **Reset seen** allows previous suggestions to appear again. It does not change Plex’s watched status.
- If there are no matches, try **Reset filters** or check your selected libraries.

## Configuration and storage

The Docker image listens on container port `5000`. To use a different host port, change the left side of the mapping, for example `8080:5000`. The `PORT` variable applies when running `python app.py` directly.

Flask uses `SECRET_KEY` to sign session cookies, not encrypt them. Protect the key and the entire data directory. The default development key is not suitable for a deployed instance.

| File in `/app/data` | Purpose |
| --- | --- |
| `config.json` | Plex connection details, selected libraries and preferences |
| `users.json` | Local account and password hash |
| `watchlist.json` | Saved titles |
| `pick_history.json` | Recent picks |

## Building from Source

### Prerequisites

- Python 3.9+
- pip

### Development Setup

```bash
# Clone the repository
git clone https://github.com/KelTech-Services/MediaRoulette.git
cd MediaRoulette

# Create a virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the development server
python app.py
```

Open **http://localhost:5000** in your browser.

### Build Docker Image Locally

```bash
docker build -t mediaroulette .
docker run -d -p 5000:5000 -e SECRET_KEY="${SECRET_KEY:?Set SECRET_KEY first}" -v mediaroulette-data:/app/data mediaroulette
```

---

## Troubleshooting

### Forgot password or locked out

**Settings → Reset password** removes the local admin account. Use it only if you intend to repeat account setup. If locked out, stop the container, restrict access to the setup page, back up the data directory, and move `users.json` to a private backup location outside the mount. Restart the container and immediately create a new account. Keep `config.json` and the other data files intact.

### Missing picks or posters

Check your Plex connection and library selections in **Settings**. MediaRoulette shows the drive-in illustration when a poster is unavailable.

---

## Tech Stack

- **Backend:** Python, Flask
- **Frontend:** HTML, CSS, JavaScript, Jinja2 templates
- **Authentication:** Local admin or external proxy, plus Plex account linking
- **Deployment:** Docker, Gunicorn

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Contributing

Contributions are welcome! Please see our [Contributing Guide](CONTRIBUTING.md) for details on how to report bugs, request features, and support the project.

---

## Acknowledgments

- [Plex](https://plex.tv) for the amazing media server
- Built with ❤️ by [KelTech Services](https://github.com/KelTech-Services)
