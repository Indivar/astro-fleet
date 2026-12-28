# create-astro-fleet

Scaffold an [Astro Fleet](https://github.com/indivar/astro-fleet) monorepo, or add a new site to an existing one.

## Usage

Bootstrap a new fleet (interactive):

```bash
bunx create-astro-fleet
# or
bun create astro-fleet
```

**Requires** [Bun](https://bun.sh) and Node 22.23.4 or newer. `npm create astro-fleet`
also creates the project, but the workspace needs Bun: answer no to installing,
then run `bun install` in the new folder.

Add a site to the current fleet:

```bash
bunx create-astro-fleet add acme.com saas
```

Non-interactive:

```bash
bunx create-astro-fleet ./my-fleet --domain acme.com --preset saas
```

## Staying on Astro 6

This version creates an Astro 7 fleet. For the previous version, on Astro 6:

```bash
bunx create-astro-fleet@0.5.2
```

## Commands

| Command                      | Purpose                                           |
| ---------------------------- | ------------------------------------------------- |
| `init [dir]` *(default)*     | Download the fleet template, scaffold first site  |
| `add <domain> [preset]`      | Add a site to the fleet containing the CWD        |
| `help`                       | Show help                                         |

## Presets

- `corporate` — navy + gold, serif headings. Consulting, finance, law.
- `saas` — dark + neon, geometric sans. Developer tools, B2B SaaS.
- `warm` — cream + amber, display serif. Restaurants, wellness, retail.

## Options

### `init`

- `--template <source>` — giget source, default `github:indivar/astro-fleet#v3.0.0` (pinned to a specific fleet release tag; bumped inside the CLI when a new template ships)
- `--domain <name>` — skip the first-site domain prompt
- `--preset <name>` — skip the preset prompt
- `--keep-demos` — keep the three demo sites as reference
- `--install` — install dependencies after scaffold without prompting
- `--no-install` — skip dependency install without prompting

When neither `--install` nor `--no-install` is passed, the CLI asks interactively. The package manager is auto-detected from `npm_config_user_agent` (so `bunx create-astro-fleet` uses Bun), falling back to Bun. Only Bun is tested; `npm install` does not support this workspace.

### `add`

- `--preset <name>` — default `corporate`

## License

MIT
