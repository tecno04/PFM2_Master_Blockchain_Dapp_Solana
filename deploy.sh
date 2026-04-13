#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# deploy.sh — Anchor deployment helper for trazability-sol
#
# Usage:
#   ./deploy.sh [OPTIONS]
#
# Options:
#   -u | --url     <rpc-url>     RPC endpoint to deploy to (required)
#   -w | --wallet  <path>        Path to keypair JSON  (default: ~/.config/solana/id.json)
#   -p | --program <name>        Anchor program name   (default: trazability_sol)
#   -t | --timeout <seconds>     RPC health-check timeout in seconds (default: 10)
#   -h | --help                  Show this help
#
# Examples:
#   ./deploy.sh --url http://127.0.0.1:8899                          # localnet
#   ./deploy.sh -u https://api.devnet.solana.com                     # devnet
#   ./deploy.sh -u https://api.mainnet-beta.solana.com -w ~/my.json  # mainnet
# ---------------------------------------------------------------------------

set -euo pipefail

# ── Colors ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

info()    { echo -e "${CYAN}[INFO]${NC}  $*"; }
success() { echo -e "${GREEN}[OK]${NC}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }
die()     { error "$*"; exit 1; }

# ── Usage ─────────────────────────────────────────────────────────────────────
usage() {
  grep '^#' "$0" | sed 's/^# \{0,1\}//' | sed -n '/^Usage:/,/^---/p' | head -n -1
  exit 0
}

# ─────────────────────────────────────────────────────────────────────────────
# OS DETECTION
# Sets: OS_TYPE        (macos | linux-deb | linux-rpm | linux-unknown |
#                       wsl-deb | wsl-rpm  | gitbash  | unknown)
#       OS_NAME        (human-readable label)
#       DEFAULT_WALLET (platform-correct default keypair path)
# ─────────────────────────────────────────────────────────────────────────────
detect_os() {
  local raw
  raw="$(uname -s 2>/dev/null || echo "Unknown")"

  case "$raw" in
    Darwin)
      OS_TYPE="macos"
      OS_NAME="macOS"
      DEFAULT_WALLET="${HOME}/.config/solana/id.json"
      ;;
    Linux)
      local is_wsl=false
      grep -qiE "microsoft|wsl" /proc/version 2>/dev/null && is_wsl=true

      if command -v apt-get >/dev/null 2>&1; then
        if [[ "$is_wsl" == true ]]; then
          OS_TYPE="wsl-deb";   OS_NAME="Windows (WSL – Debian/Ubuntu)"
        else
          OS_TYPE="linux-deb"; OS_NAME="Linux (Debian/Ubuntu)"
        fi
      elif command -v dnf >/dev/null 2>&1 || command -v yum >/dev/null 2>&1; then
        if [[ "$is_wsl" == true ]]; then
          OS_TYPE="wsl-rpm";   OS_NAME="Windows (WSL – RHEL/Fedora)"
        else
          OS_TYPE="linux-rpm"; OS_NAME="Linux (RHEL/Fedora)"
        fi
      else
        OS_TYPE="linux-unknown"
        [[ "$is_wsl" == true ]] && OS_NAME="Windows (WSL – unknown distro)" \
                                || OS_NAME="Linux (unknown distro)"
      fi
      DEFAULT_WALLET="${HOME}/.config/solana/id.json"
      ;;
    MINGW*|MSYS*|CYGWIN*)
      OS_TYPE="gitbash"
      OS_NAME="Windows (Git Bash / MSYS2)"
      # Git Bash maps HOME → C:\Users\<user>.
      # Solana on Windows writes keys to %USERPROFILE%\.config\solana\id.json
      # which resolves to $HOME/.config/solana/id.json inside Git Bash.
      DEFAULT_WALLET="${HOME}/.config/solana/id.json"
      ;;
    *)
      OS_TYPE="unknown"
      OS_NAME="Unknown (${raw})"
      DEFAULT_WALLET="${HOME}/.config/solana/id.json"
      ;;
  esac
}

detect_os
info "Detected OS: ${BOLD}${OS_NAME}${NC}"
echo ""

# ── OS-specific early warnings ────────────────────────────────────────────────
case "$OS_TYPE" in
  gitbash)
    warn "Git Bash has known path and line-ending quirks with Anchor / Rust."
    warn "For the best experience, run this script inside ${BOLD}WSL2${NC}${YELLOW} instead."
    echo ""
    ;;
  wsl-deb|wsl-rpm)
    warn "Ensure 'rustup', 'solana' and 'anchor' are the ${BOLD}WSL-native${NC}${YELLOW} binaries."
    warn "Run: ${BOLD}which rustup && which solana && which anchor${NC}${YELLOW}"
    warn "All should resolve to /home/... paths — NOT /mnt/c/... (Windows host binaries)."
    echo ""
    ;;
  unknown|linux-unknown)
    warn "Could not detect the OS / package manager."
    warn "Install system dependencies manually before continuing."
    echo ""
    ;;
esac

# ─────────────────────────────────────────────────────────────────────────────
# SYSTEM PACKAGE CHECKERS (Linux / WSL)
# These packages are required BEFORE installing Rust, Solana, or Anchor.
# Source: https://solana.com/es/docs/intro/installation/dependencies
# ─────────────────────────────────────────────────────────────────────────────
check_sys_deps_macos() {
  if xcode-select -p >/dev/null 2>&1; then
    success "Xcode Command Line Tools are installed."
  else
    warn "Xcode Command Line Tools are NOT installed."
    echo -e "  ${YELLOW}Install command:${NC} ${BOLD}xcode-select --install${NC}"
    echo ""
    read -r -p "  Open the installer now? [y/N] " _CONFIRM
    echo ""
    if [[ "$_CONFIRM" =~ ^[Yy]$ ]]; then
      info "Opening Xcode Command Line Tools installer (follow the GUI prompt)…"
      xcode-select --install || true
      warn "Re-run this script after the installation completes."
      exit 0
    else
      die "Cannot continue without Xcode Command Line Tools. Install them and re-run."
    fi
  fi
}

check_sys_deps_deb() {
  local required_pkgs=(
    build-essential
    pkg-config
    libudev-dev
    llvm
    libclang-dev
    protobuf-compiler
    libssl-dev
  )

  local missing=()
  for pkg in "${required_pkgs[@]}"; do
    dpkg -s "$pkg" >/dev/null 2>&1 || missing+=("$pkg")
  done

  if [[ ${#missing[@]} -eq 0 ]]; then
    success "All required system packages are installed."
    return 0
  fi

  warn "The following system packages are required but NOT installed:"
  for pkg in "${missing[@]}"; do
    echo -e "    ${YELLOW}•${NC} ${BOLD}${pkg}${NC}"
  done
  echo ""
  echo -e "  ${YELLOW}Install command:${NC}"
  echo -e "    ${BOLD}sudo apt-get update && sudo apt-get install -y ${missing[*]}${NC}"
  echo ""
  read -r -p "  Install missing packages now? [y/N] " _CONFIRM
  echo ""
  if [[ "$_CONFIRM" =~ ^[Yy]$ ]]; then
    info "Installing missing system packages…"
    sudo apt-get update && sudo apt-get install -y "${missing[@]}" \
      || die "Failed to install system packages. Run the command above manually and re-run."
    success "System packages installed."
  else
    die "Cannot continue without the required system packages. Install them manually and re-run."
  fi
}

check_sys_deps_rpm() {
  local pkg_manager
  command -v dnf >/dev/null 2>&1 && pkg_manager="dnf" || pkg_manager="yum"

  warn "On RHEL/Fedora the following must be installed before Solana:"
  echo -e "    ${YELLOW}Groups :${NC}  ${BOLD}c-development, development-tools${NC}"
  echo -e "    ${YELLOW}Packages:${NC} ${BOLD}pkg-config, openssl-devel${NC}"
  echo ""
  echo -e "  ${YELLOW}Install command:${NC}"
  echo -e "    ${BOLD}sudo ${pkg_manager} upgrade --refresh && \\"
  echo -e "    sudo ${pkg_manager} group install c-development development-tools && \\"
  echo -e "    sudo ${pkg_manager} install pkg-config openssl-devel${NC}"
  echo ""
  read -r -p "  Run the install command now? [y/N] " _CONFIRM
  echo ""
  if [[ "$_CONFIRM" =~ ^[Yy]$ ]]; then
    info "Installing system packages…"
    sudo "$pkg_manager" upgrade --refresh && \
    sudo "$pkg_manager" group install c-development development-tools && \
    sudo "$pkg_manager" install pkg-config openssl-devel \
      || die "Failed to install system packages. Run the command above manually and re-run."
    success "System packages installed."
  else
    die "Cannot continue without the required system packages. Install them manually and re-run."
  fi
}

info "Checking system-level dependencies…"
case "$OS_TYPE" in
  macos)              check_sys_deps_macos ;;
  linux-deb|wsl-deb)  check_sys_deps_deb  ;;
  linux-rpm|wsl-rpm)  check_sys_deps_rpm  ;;
  gitbash)
    warn "Cannot auto-check system packages on Git Bash."
    warn "Ensure Rust, Solana, and Anchor are already installed on your system."
    ;;
  *)
    warn "Cannot auto-check system packages for your OS."
    ;;
esac
echo ""

# ─────────────────────────────────────────────────────────────────────────────
# SOLANA TOOLCHAIN CHECK
# Checks for curl, rustc/cargo, solana, anchor, and solana-keygen.
# If any are missing, offers to install the entire toolchain in one step using
# the official Solana installer (installs Rust + Solana CLI + Anchor together).
# Nothing is installed without explicit user confirmation.
# ─────────────────────────────────────────────────────────────────────────────

# Official all-in-one installer command
SOLANA_TOOLCHAIN_INSTALLER="curl --proto '=https' --tlsv1.2 -sSfL https://solana-install.solana.workers.dev | bash"

print_tool_versions() {
  echo ""
  info "Installed tool versions:"
  echo -e "    rustc         : ${BOLD}$(rustc --version 2>/dev/null || echo 'not found')${NC}"
  echo -e "    cargo         : ${BOLD}$(cargo --version 2>/dev/null || echo 'not found')${NC}"
  echo -e "    solana        : ${BOLD}$(solana --version 2>/dev/null || echo 'not found')${NC}"
  echo -e "    solana-keygen : ${BOLD}$(solana-keygen --version 2>/dev/null || echo 'not found')${NC}"
  echo -e "    anchor        : ${BOLD}$(anchor --version 2>/dev/null || echo 'not found')${NC}"
  echo ""
}

check_toolchain() {
  local tools=("curl" "rustc" "cargo" "solana" "solana-keygen" "anchor")
  local missing=()

  for t in "${tools[@]}"; do
    command -v "$t" >/dev/null 2>&1 || missing+=("$t")
  done

  if [[ ${#missing[@]} -eq 0 ]]; then
    success "All required tools are installed."
    print_tool_versions
    return 0
  fi

  warn "The following required tools are NOT installed:"
  for t in "${missing[@]}"; do
    echo -e "    ${YELLOW}•${NC} ${BOLD}${t}${NC}"
  done
  echo ""

  case "$OS_TYPE" in
    gitbash)
      error "Automatic installation is not supported on Git Bash."
      error "Install the Solana toolchain inside WSL2 for a fully supported environment."
      error "Then re-run this script from within WSL2."
      die "Cannot continue without the required tools."
      ;;
    *)
      echo -e "  ${YELLOW}The official Solana installer sets up Rust, Solana CLI, and Anchor in one step:${NC}"
      echo -e "    ${BOLD}${SOLANA_TOOLCHAIN_INSTALLER}${NC}"
      echo ""
      read -r -p "  Run the installer now? [y/N] " _CONFIRM
      echo ""
      if [[ "$_CONFIRM" =~ ^[Yy]$ ]]; then
        info "Running the Solana toolchain installer…"
        eval "$SOLANA_TOOLCHAIN_INSTALLER" \
          || die "Installer failed. Try running it manually and then re-run this script."

        # Reload environment paths updated by the installer
        # shellcheck disable=SC1091
        [[ -f "${HOME}/.cargo/env" ]] && source "${HOME}/.cargo/env"

        # Some installers update PATH in .bashrc/.zshrc but not the current session;
        # try common install locations explicitly.
        export PATH="${HOME}/.cargo/bin:${HOME}/.local/share/solana/install/active_release/bin:${PATH}"

        # Verify each tool is now available
        local still_missing=()
        for t in "${tools[@]}"; do
          command -v "$t" >/dev/null 2>&1 || still_missing+=("$t")
        done

        if [[ ${#still_missing[@]} -gt 0 ]]; then
          warn "The following tools are still not in PATH after install:"
          for t in "${still_missing[@]}"; do
            echo -e "    ${YELLOW}•${NC} ${BOLD}${t}${NC}"
          done
          warn "Open a new terminal (or run: source ~/.bashrc) so PATH is refreshed, then re-run this script."
          die "Cannot continue — PATH not updated yet."
        fi

        success "Solana toolchain installed successfully."
        print_tool_versions
      else
        die "Cannot continue without the required tools. Install them manually and re-run."
      fi
      ;;
  esac
}

info "Checking required CLI tools…"
check_toolchain
echo ""

# ── Defaults ─────────────────────────────────────────────────────────────────
RPC_URL=""
WALLET="$DEFAULT_WALLET"
PROGRAM="trazability_sol"
TIMEOUT=10

# ── Argument parsing ─────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case "$1" in
    -u|--url)      RPC_URL="$2";   shift 2 ;;
    -w|--wallet)   WALLET="$2";    shift 2 ;;
    -p|--program)  PROGRAM="$2";   shift 2 ;;
    -t|--timeout)  TIMEOUT="$2";   shift 2 ;;
    -h|--help)     usage ;;
    *) die "Unknown option: $1  (use --help for usage)" ;;
  esac
done

# ── Validate required args ────────────────────────────────────────────────────
[[ -z "$RPC_URL" ]] && die "--url / -u is required. Example: ./deploy.sh --url https://api.devnet.solana.com"

# ── Resolve friendly cluster name ─────────────────────────────────────────────
resolve_cluster_label() {
  case "$1" in
    *"mainnet-beta"*)  echo "mainnet-beta" ;;
    *"devnet"*)        echo "devnet" ;;
    *"testnet"*)       echo "testnet" ;;
    "http://127.0.0.1:8899"|"http://localhost:8899") echo "localnet" ;;
    *)                 echo "custom ($1)" ;;
  esac
}
CLUSTER_LABEL=$(resolve_cluster_label "$RPC_URL")

# ── Safety gate for mainnet ───────────────────────────────────────────────────
if [[ "$CLUSTER_LABEL" == "mainnet-beta" ]]; then
  warn "You are about to deploy to ${BOLD}MAINNET-BETA${NC}${YELLOW}."
  read -r -p "  Type 'yes' to confirm: " CONFIRM
  [[ "$CONFIRM" == "yes" ]] || die "Aborted by user."
fi

# ── Wallet check ──────────────────────────────────────────────────────────────
WALLET_EXPANDED="${WALLET/#\~/$HOME}"
[[ -f "$WALLET_EXPANDED" ]] || die "Wallet keypair not found at: ${WALLET_EXPANDED}"
success "Wallet found: ${WALLET_EXPANDED}"

PUBKEY=$(solana-keygen pubkey "$WALLET_EXPANDED" 2>/dev/null) \
  || die "Could not read public key from wallet file: ${WALLET_EXPANDED}"
info "Deploying with pubkey: ${BOLD}${PUBKEY}${NC}"

# ─────────────────────────────────────────────────────────────────────────────
# NETWORK HEALTH CHECK
# The RPC endpoint MUST return an explicit "ok" status.
# Any other result (unreachable, error, behind, ambiguous) stops the script
# immediately — no builds, no deploys, no SOL spent.
# ─────────────────────────────────────────────────────────────────────────────
echo ""
info "Checking RPC endpoint: ${BOLD}${RPC_URL}${NC} (timeout: ${TIMEOUT}s)…"

HTTP_STATUS=$(curl --silent --max-time "$TIMEOUT" \
  --output /dev/null --write-out "%{http_code}" \
  --header "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' \
  "${RPC_URL}") || true

if [[ "$HTTP_STATUS" != "200" ]]; then
  echo ""
  error "RPC endpoint is DOWN or unreachable."
  error "  URL    : ${RPC_URL}"
  error "  HTTP   : ${HTTP_STATUS:-000}"
  error "  Cluster: ${CLUSTER_LABEL}"
  echo ""
  die "Script stopped. No build or deploy was executed. No SOL was spent."
fi

HEALTH_RESPONSE=$(curl --silent --max-time "$TIMEOUT" \
  --header "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' \
  "${RPC_URL}")

if echo "$HEALTH_RESPONSE" | grep -q '"ok"'; then
  success "RPC node is healthy and reachable."
else
  # Any response that is not an explicit "ok" is treated as DOWN — no gray area.
  HEALTH_DETAIL=$(echo "$HEALTH_RESPONSE" | grep -o '"message":"[^"]*"' | head -1 \
    || echo "no details available")
  echo ""
  error "RPC node is NOT healthy."
  error "  URL    : ${RPC_URL}"
  error "  Cluster: ${CLUSTER_LABEL}"
  error "  Detail : ${HEALTH_DETAIL}"
  error "  Raw    : ${HEALTH_RESPONSE}"
  echo ""
  die "Script stopped. No build or deploy was executed. No SOL was spent."
fi

# ── Balance check ─────────────────────────────────────────────────────────────
info "Checking wallet balance on ${CLUSTER_LABEL}…"
BALANCE=$(solana balance "$PUBKEY" --url "$RPC_URL" 2>/dev/null || echo "unknown")
info "Balance: ${BOLD}${BALANCE}${NC}"

if [[ "$BALANCE" == "0 SOL" ]]; then
  warn "Wallet balance is 0 SOL — the deploy will likely fail due to insufficient funds."
fi

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}─────────────────────────────────────────${NC}"
echo -e "  ${BOLD}Deployment summary${NC}"
echo -e "  OS       : ${CYAN}${OS_NAME}${NC}"
echo -e "  Cluster  : ${CYAN}${CLUSTER_LABEL}${NC}"
echo -e "  RPC URL  : ${CYAN}${RPC_URL}${NC}"
echo -e "  Wallet   : ${CYAN}${WALLET_EXPANDED}${NC}"
echo -e "  Pubkey   : ${CYAN}${PUBKEY}${NC}"
echo -e "  Balance  : ${CYAN}${BALANCE}${NC}"
echo -e "  Program  : ${CYAN}${PROGRAM}${NC}"
echo -e "${BOLD}─────────────────────────────────────────${NC}"
echo ""

# ── Build ─────────────────────────────────────────────────────────────────────
info "Building program with 'anchor build'…"
NO_DNA=1 anchor build \
  || die "anchor build failed. Fix compilation errors before deploying."
success "Build complete."
echo ""

# ── Deploy ────────────────────────────────────────────────────────────────────
info "Deploying with 'anchor deploy'…"
NO_DNA=1 anchor deploy \
  --provider.cluster "$RPC_URL" \
  --provider.wallet  "$WALLET_EXPANDED" \
  --program-name     "$PROGRAM" \
  && success "Deployment successful to ${BOLD}${CLUSTER_LABEL}${NC}." \
  || die "anchor deploy failed. Check the output above."
