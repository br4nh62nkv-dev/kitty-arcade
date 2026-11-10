# Kitty Arcade

Kitty Arcade is a free, cat-themed browser game site, live at https://playkittyarcade.com.

- `deploy/` is the live site. Each game has its own folder, and `classic/` and `assets/` hold the shared files.
- `chatgpt-starter-pack/` has the brief and a one-file example game to give ChatGPT when drafting new games.
- `tools/` holds page and test helper scripts.

Deploy (Cloudflare Pages project `kitty-arcade`):

    npx wrangler pages deploy deploy --project-name kitty-arcade --branch main
