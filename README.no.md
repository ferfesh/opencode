<p align="center">
  <a href="https://demug.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="deMug logo">
    </picture>
  </a>
</p>
<p align="center">AI-kodeagent med åpen kildekode.</p>
<p align="center">
  <a href="https://demug.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/demug-ai"><img alt="npm" src="https://img.shields.io/npm/v/demug-ai?style=flat-square" /></a>
  <a href="https://github.com/ferfesh/demug/actions/workflows/publish.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/ferfesh/demug/publish.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![deMug Terminal UI](packages/web/src/assets/lander/screenshot.png)](https://demug.ai)

---

### Installasjon

```bash
# YOLO
curl -fsSL https://demug.ai/install | bash

# Pakkehåndterere
npm i -g demug-ai@latest        # eller bun/pnpm/yarn
scoop install demug             # Windows
choco install demug             # Windows
brew install ferfesh/tap/demug # macOS og Linux (anbefalt, alltid oppdatert)
brew install demug              # macOS og Linux (offisiell brew-formel, oppdateres sjeldnere)
sudo pacman -S demug            # Arch Linux (Stable)
paru -S demug-bin               # Arch Linux (Latest from AUR)
mise use -g demug               # alle OS
nix run nixpkgs#demug           # eller github:ferfesh/demug for nyeste dev-branch
```

> [!TIP]
> Fjern versjoner eldre enn 0.1.x før du installerer.

### Desktop-app (BETA)

deMug er også tilgjengelig som en desktop-app. Last ned direkte fra [releases-siden](https://github.com/ferfesh/demug/releases) eller [demug.ai/download](https://demug.ai/download).

| Plattform             | Nedlasting                         |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `demug-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `demug-desktop-mac-x64.dmg`     |
| Windows               | `demug-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm` eller AppImage      |

```bash
# macOS (Homebrew)
brew install --cask demug-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/demug-desktop
```

#### Installasjonsmappe

Installasjonsskriptet bruker følgende prioritet for installasjonsstien:

1. `$DEMUG_INSTALL_DIR` - Egendefinert installasjonsmappe
2. `$XDG_BIN_DIR` - Sti som følger XDG Base Directory Specification
3. `$HOME/bin` - Standard brukerbinar-mappe (hvis den finnes eller kan opprettes)
4. `$HOME/.demug/bin` - Standard fallback

```bash
# Eksempler
DEMUG_INSTALL_DIR=/usr/local/bin curl -fsSL https://demug.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://demug.ai/install | bash
```

### Agents

deMug har to innebygde agents du kan bytte mellom med `Tab`-tasten.

- **build** - Standard, agent med full tilgang for utviklingsarbeid
- **plan** - Skrivebeskyttet agent for analyse og kodeutforsking
  - Nekter filendringer som standard
  - Spør om tillatelse før bash-kommandoer
  - Ideell for å utforske ukjente kodebaser eller planlegge endringer

Det finnes også en **general**-subagent for komplekse søk og flertrinnsoppgaver.
Den brukes internt og kan kalles via `@general` i meldinger.

Les mer om [agents](https://demug.ai/docs/agents).

### Dokumentasjon

For mer info om hvordan du konfigurerer deMug, [**se dokumentasjonen**](https://demug.ai/docs).

### Bidra

Hvis du vil bidra til deMug, les [contributing docs](./CONTRIBUTING.md) før du sender en pull request.

### Bygge på deMug

Hvis du jobber med et prosjekt som er relatert til deMug og bruker "demug" som en del av navnet; for eksempel "demug-dashboard" eller "demug-mobile", legg inn en merknad i README som presiserer at det ikke er bygget av deMug-teamet og ikke er tilknyttet oss på noen måte.

---

**Bli med i fellesskapet** [Discord](https://discord.gg/demug) | [X.com](https://x.com/demug)
