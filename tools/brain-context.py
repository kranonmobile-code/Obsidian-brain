#!/usr/bin/env python3
"""Authority-aware local context router for the Second Brain.

This is deliberately lexical and deterministic. It does not embed the vault and it
does not treat semantic similarity as authority. The router:

1. keeps raw sources, archive and log out of current-answer retrieval by default;
2. pins the compact VEYR kernel for VEYR work without making it the owner of every fact;
3. routes the query to canonical owner notes;
4. ranks remaining living notes using authority, aliases, retrieval terms and body text;
5. preserves lifecycle/status in its output;
6. ships golden-query regression tests via --self-test.

No third-party Python packages are required.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterable


# Windows PowerShell 5.1 commonly exposes a legacy console code page. The vault
# intentionally contains Dutch diacritics and emoji, so make CLI output UTF-8
# instead of failing on an otherwise valid context pack.
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")


ROOT = Path(__file__).resolve().parent.parent
VAULT = ROOT / "obsidian brain"
WIKI = VAULT / "wiki"
ARCHIVE = VAULT / "archief"
SOURCES = VAULT / "sources"


STOPWORDS = {
    "aan", "als", "bij", "dan", "dat", "de", "den", "der", "deze", "die",
    "dit", "door", "een", "en", "er", "geen", "haar", "heb", "heeft", "het",
    "hier", "hoe", "hun", "ik", "in", "is", "kan", "maken", "maken", "met",
    "moet", "naar", "niet", "nu", "of", "om", "ons", "onze", "op", "over",
    "te", "tot", "uit", "van", "voor", "wat", "we", "welke", "wie", "wij",
    "wil", "wordt", "zijn", "zou",
    "a", "an", "and", "are", "as", "at", "be", "by", "do", "for", "from",
    "how", "in", "is", "it", "of", "on", "or", "our", "the", "this", "to",
    "what", "which", "who", "with",
}


HISTORICAL_STATUSES = {
    "historical", "superseded", "vervangen", "deprecated", "rejected",
    "stale-needs-reconciliation", "archived", "tombstone",
}


INTENT_TERMS = {
    "brand_core": {
        "hoofdgedachte", "merkkern", "north", "star", "belief", "worldview",
        "lens", "merkgevoel", "gevoel", "voelen", "voelt", "feel", "majestic", "mysterieus",
        "presence", "aanwezigheid",
    },
    "brand_identity": {
        "brand", "merk", "branding", "positionering", "tone", "voice", "toon",
        "copy", "tagline", "slogan", "logo", "embleem", "wordmark", "naam", "lore",
    },
    "brand_brain": {
        "brandbrain", "merkbrein",
    },
    "belonging": {
        "merktrouw", "loyaliteit", "community", "congregation", "cult", "sekte",
        "merktrouwritueel", "merktrouwrituelen", "merkritueel", "merkrituelen",
        "symbool", "symbolen", "badge", "ritueel", "rituelen", "initiatie", "inwijding",
        "scripture", "prophet", "profeet",
        "founder", "steward", "drager", "dragers", "raamwerk", "zesdragers", "framework",
    },
    "audience": {
        "doelgroep", "audience", "klant", "koper", "persona", "demografie", "leeftijd",
    },
    "creative": {
        "creatief", "concept", "idee", "video", "campagne", "beeld", "visual",
        "foto", "fotografie", "tiktok", "reels", "film", "story", "verhaal",
        "edit", "montage", "muziek", "sound", "shot", "homepagevideo", "hero",
        "advertentie", "advertising", "advertorial", "ad",
        # A video script is creative work. Without these terms
        # "Maak een videoscript voor VEYR" fell back to intent=general
        # and returned an empty pack.
        "script", "videoscript", "scripts", "storyboard", "scenario", "draaiboek",
        "shotlist", "shotlijst", "voiceover", "voice-over",
    },
    "store": {
        "shopify", "store", "storefront", "theme", "thema", "checkout", "cart",
        "winkel", "pdp", "productpagina", "homepage", "live", "preview", "publiceren",
    },
    "ambassadors": {
        "ambassador", "ambassadors", "ambassadorprogramma", "affiliate", "affiliates",
        "referral", "commissie", "commissies", "kortingscode", "kortingscodes",
        "uitbetaling", "uitbetalingen", "iban",
    },
    "claims": {
        "claim", "claims", "materiaal", "material", "316l", "waterproof", "water",
        "tarnish", "18k", "goud", "gold", "legering", "staal", "steel", "bewijs",
        "evidence", "lab", "reach",
    },
    "claim_permission": {
        "mag", "toegestaan", "toestemming", "autorisatie", "gebruiken", "publiceren",
        "allowed", "permission", "authorize", "use",
    },
    "claim_truth": {
        "werkelijk", "echt", "waar", "bewezen", "verified", "true", "really",
        "certified", "samenstelling", "gehalte",
    },
    "persuasion": {
        "overtuigen", "overtuiging", "overtuigend", "overtuigende", "overtuigingskader",
        "persuasion", "persuasive", "wiebe", "wiifm", "copywriting", "verkooptekst",
        "verkoopcopy", "frictie", "identiteitslijn", "identiteitslijnen", "moneywords",
        "headline", "subline",
    },
    "operations": {
        "retour", "retourtermijn", "return", "levering", "levertijd", "delivery",
        "verzending", "verzendtermijn", "shipping", "plan",
        "orders", "bestellingen", "klanten", "inventory", "voorraad", "prijsband",
        "billing", "betaal", "betaling", "themeid",
    },
    "decision": {
        "beslissing", "besluit", "besloten", "beslist", "kiezen", "gekozen", "keuze",
        "vastgelegd", "openstaand", "openstaande", "onbeslist", "onopgelost", "onzeker", "conflict",
        "publicatiehero", "publiceren", "decision", "decide", "publish",
    },
    "source": {
        "bron", "bronnen", "source", "transcript", "herkomst", "provenance", "studie",
        "vandaan", "origine", "oorsprong", "mastercontext",
    },
    "history": {
        "geschiedenis", "historisch", "vroeger", "vorige", "gebeurde", "history",
        "archive", "archief", "log", "toen",
    },
    "brain_system": {
        "rag", "retrieval", "router", "contextpack", "context-pack", "architectuur",
        "breinarchitectuur", "authority", "authority-aware", "chunking", "golden",
        "github", "git", "sync", "synchronisatie", "synchroniseren", "opencode",
        "claude", "codex", "agent", "agents", "harness", "parker", "ruflo",
        "openhuman", "starred",
    },
    "profile": {"profiel", "persoonlijk", "werkstijl", "serhat", "profile"},
    "goals": {"doelen", "jaarplan", "budget", "goals", "targets"},
    "social_copy": {"caption", "instagram", "social", "socials", "post", "campagnecopy"},
    "product_copy": {"productbeschrijving", "producttekst", "productcopy", "pdpcopy"},
    "landing_page": {"landingpage", "landingspagina", "webpagina"},
    "packaging": {"verpakking", "packaging", "doos", "unboxing"},
    "trust_compliance": {
        "retourbeleid", "retour", "herroeping", "herroepingsrecht", "policy", "policies",
        "placeholder", "countdown", "urgentie", "korting", "doorstreep", "doorstreepprijs",
        "compareatprice", "prijsanker", "prijsarchitectuur", "prijsband", "kbo", "btw",
        "gpsr", "blocker", "blockers", "launchaudit", "launch-audit", "audit", "garantie",
        "warranty", "vertrouwensladder", "risicoladder", "trust", "juridisch", "levertijd",
    },
}


# Product and tool names that appear in ordinary task requests. On their own
# they never mean "this task is about the brain's own architecture".
# Notes that could not be read this run; surfaced as a WARNING instead of a crash.
UNREADABLE_NOTES: list[str] = []


BRAIN_SYSTEM_AMBIGUOUS = {
    "claude", "codex", "agent", "agents", "git", "github", "sync", "architectuur",
}


AUTHORITY_BY_INTENT = {
    "brand_core": {"central-belief", "intended-feeling", "brand-lens", "rejected-status-quo"},
    "brand_identity": {"product-positioning", "name-and-internal-lore", "tone-of-voice", "official-logo"},
    "brand_brain": {"brand-brain-navigation-model"},
    "belonging": {"symbol-hierarchy", "voluntary-ritual", "core-language", "founder-voice"},
    "audience": {"target-audience", "audience"},
    "creative": {"visual-vocabulary", "visual-production-rules", "content-functions", "storytelling-skeletons"},
    "store": {"live-store-state", "store-implementation"},
    "ambassadors": {"ambassador-program-rules", "ambassador-architecture", "ambassador-rollout-state"},
    "claims": {"publication-copy-policy", "material-evidence", "product-claims", "material-class-knowledge"},
    "operations": {"live-store-state", "operational-snapshot"},
    "decision": {"decision-record", "open-questions"},
    "source": {"source-register"},
    "brain_system": {
        "retrieval-architecture", "brain-health", "fact-ownership",
        "multi-ai-collaboration", "git-sync-architecture", "agent-harness",
        "repository-tool-selection",
    },
    "profile": {"owner-profile", "work-style"},
    "goals": {"project-goals", "budget-constraints"},
    "social_copy": {"tone-of-voice", "content-functions", "target-audience"},
    "product_copy": {"publication-copy-policy", "catalog-product-state", "target-audience"},
    "landing_page": {"store-implementation", "content-functions", "target-audience"},
    "packaging": {"official-logo", "visual-vocabulary", "symbol-hierarchy"},
    "trust_compliance": {
        "trust-remediation", "price-architecture", "launch-audit",
        "trust-ladder", "risk-ladder",
    },
    "persuasion": {"persuasion-framework", "tone-of-voice", "target-audience"},
}


PATHS = {
    "current": "wiki/current-state.md",
    "hot": "wiki/hot.md",
    "index": "wiki/index.md",
    "decisions": "wiki/decisions.md",
    "questions": "wiki/open-questions.md",
    "sources": "wiki/sources.md",
    "log": "wiki/log.md",
    "kernel": "wiki/projects/veyr/veyr-merkkern.md",
    "doctrine": "wiki/projects/veyr/veyr-merkdoctrine.md",
    "brand": "wiki/projects/veyr/veyr-brand.md",
    "audience": "wiki/projects/veyr/veyr-doelgroep.md",
    "visuals": "wiki/projects/veyr/veyr-visuals.md",
    "content": "wiki/projects/veyr/veyr-content.md",
    "creative": "wiki/kennis/creatieve-regie.md",
    "store": "wiki/projects/veyr/veyr-store.md",
    "ambassadors": "wiki/projects/veyr/veyr-ambassadors.md",
    "evidence": "wiki/projects/veyr/veyr-materiaalbewijs.md",
    "binding": "wiki/kennis/merkbinding.md",
    "concepts": "wiki/projects/veyr/veyr-concepten.md",
    "photography": "wiki/kennis/productfotografie.md",
    "nachtwinkel": "wiki/projects/nachtwinkel/nachtwinkel.md",
    "nachtwinkel_game": "wiki/projects/nachtwinkel/nachtwinkel-game.md",
    "brain_architecture": "wiki/kennis/brein-architectuur.md",
    "ai_collaboration": "wiki/kennis/github-ai-samenwerking.md",
    "brand_brain": "wiki/projects/veyr/veyr-brand-brain-map.md",
    "ai_repo_receipt": "sources/ai-brain-repository-audit-2026-08-24.md",
    "profile": "wiki/profile.md",
    "goals": "wiki/goals-2026.md",
    "catalog": "wiki/projects/veyr/veyr-catalog.md",
    # The trust/compliance layer was structurally unroutable: none of these notes
    # was in PATHS and none carried a requestable authority_for, so the router
    # returned an empty pack for "prijsarchitectuur", "retourbeleid" or
    # "launchaudit" while the store is publicly open with eight measured blockers.
    "trust": "wiki/projects/veyr/veyr-trust-remediation.md",
    "pricing": "wiki/projects/veyr/veyr-prijsarchitectuur.md",
    "launch_audit": "wiki/projects/veyr/veyr-launch-audit-2026-08-24.md",
    "trust_ladder": "wiki/projects/veyr/veyr-vertrouwensladder.md",
    "risk_ladder": "wiki/projects/veyr/veyr-risicoladder.md",
    # 2026-09-05: two synthesis notes that had no route. Material-class knowledge
    # (what 316L, PVD, sterling and plated brass are, with external sources) and
    # the VEYR persuasion framework (Wiebe's five levels graded against
    # consument-psychologie). Neither owns product evidence or copy permission;
    # both sit below those owners in weight.
    "material_knowledge": "wiki/kennis/materiaalkennis-316l.md",
    "persuasion": "wiki/projects/veyr/veyr-overtuigingskader.md",
}


@dataclass
class Note:
    path: str
    title: str
    meta: dict[str, Any]
    body: str
    all_text: str
    tokens: set[str] = field(default_factory=set)
    title_tokens: set[str] = field(default_factory=set)
    alias_tokens: set[str] = field(default_factory=set)
    retrieval_tokens: set[str] = field(default_factory=set)
    tag_tokens: set[str] = field(default_factory=set)

    @property
    def status(self) -> str:
        return str(self.meta.get("status", "")).casefold()

    @property
    def knowledge_id(self) -> str:
        return str(self.meta.get("knowledge_id", ""))

    @property
    def fact_carrier(self) -> bool | None:
        value = self.meta.get("fact_carrier")
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            if value.casefold() == "true":
                return True
            if value.casefold() == "false":
                return False
        return None

    def list_meta(self, key: str) -> list[str]:
        value = self.meta.get(key, [])
        if isinstance(value, list):
            return [str(item) for item in value]
        if value in (None, ""):
            return []
        return [str(value)]


def normalized(value: str) -> str:
    decomposed = unicodedata.normalize("NFKD", value.casefold())
    return "".join(ch for ch in decomposed if not unicodedata.combining(ch))


def tokenize(value: str, *, keep_stopwords: bool = False) -> list[str]:
    found = re.findall(r"[a-z0-9]+", normalized(value))
    if keep_stopwords:
        return found
    return [token for token in found if len(token) > 1 and token not in STOPWORDS]


def parse_scalar(value: str) -> Any:
    value = value.strip()
    if not value:
        return ""
    if value.casefold() == "true":
        return True
    if value.casefold() == "false":
        return False
    if value.startswith("[") and value.endswith("]"):
        inner = value[1:-1].strip()
        if not inner:
            return []
        return [item.strip().strip("'\"") for item in inner.split(",")]
    return value.strip("'\"")


def parse_markdown(text: str) -> tuple[dict[str, Any], str]:
    meta: dict[str, Any] = {}
    body = text
    if text.startswith("---"):
        match = re.match(r"^---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n|$)", text, re.S)
        if match:
            raw_meta = match.group(1)
            body = text[match.end():]
            current_key: str | None = None
            for raw_line in raw_meta.splitlines():
                line = raw_line.rstrip()
                list_match = re.match(r"^\s+-\s+(.*)$", line)
                if list_match and current_key:
                    current = meta.setdefault(current_key, [])
                    if not isinstance(current, list):
                        current = []
                        meta[current_key] = current
                    current.append(list_match.group(1).strip().strip("'\""))
                    continue
                nested_match = re.match(r"^\s{2,}([A-Za-z0-9_-]+):\s*(.*)$", line)
                if nested_match and current_key:
                    current = meta.get(current_key)
                    if not isinstance(current, dict):
                        current = {}
                        meta[current_key] = current
                    current[nested_match.group(1)] = parse_scalar(nested_match.group(2))
                    continue
                key_match = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
                if key_match:
                    current_key = key_match.group(1)
                    meta[current_key] = parse_scalar(key_match.group(2))
                elif line and not line.startswith(" "):
                    current_key = None
    return meta, body


def first_title(body: str, fallback: str) -> str:
    match = re.search(r"(?m)^#\s+(.+?)\s*$", body)
    return match.group(1).strip() if match else fallback


def relative_to_vault(path: Path) -> str:
    return path.relative_to(VAULT).as_posix()


def source_markdown_paths() -> list[Path]:
    if not SOURCES.exists():
        return []
    return sorted(SOURCES.rglob("*.md"))


def source_identifiers(path: Path, note: Note | None = None) -> set[str]:
    rel = relative_to_vault(path).replace("\\", "/")
    identifiers = {
        normalized(rel),
        normalized(path.name),
        normalized(path.stem),
    }
    if note and note.knowledge_id:
        identifiers.add(normalized(note.knowledge_id))
    return {identifier for identifier in identifiers if identifier}


def source_frontmatter_knowledge_id(path: Path) -> str:
    """Read only a bounded frontmatter prefix, never the raw source body."""
    try:
        with path.open("r", encoding="utf-8-sig") as handle:
            if handle.readline().strip() != "---":
                return ""
            bytes_seen = 0
            for _ in range(128):
                line = handle.readline()
                if not line or line.strip() == "---":
                    break
                bytes_seen += len(line.encode("utf-8"))
                if bytes_seen > 64 * 1024:
                    break
                match = re.match(r"^knowledge_id:\s*(.*?)\s*$", line)
                if match:
                    return match.group(1).strip("'\"")
    except (OSError, UnicodeDecodeError):
        return ""
    return ""


def explicit_raw_source_request(query: str) -> bool:
    """Allow raw Markdown receipts only when the query names that evidence layer."""
    qnorm = normalized(query).replace("\\", "/")
    explicit_markers = (
        "provenance",
        "bronreceipt",
        "source receipt",
        "raw source",
        "ruwe bron",
    )
    if any(marker in qnorm for marker in explicit_markers):
        return True

    # An exact repository-relative source path, filename, stem or knowledge ID
    # is itself an explicit request. Read just enough frontmatter to recognize
    # knowledge IDs; source bodies remain outside the normal retrieval corpus.
    for path in source_markdown_paths():
        identifiers = source_identifiers(path)
        knowledge_id = source_frontmatter_knowledge_id(path)
        if knowledge_id:
            identifiers.add(normalized(knowledge_id))
        if any(identifier in qnorm for identifier in identifiers):
            return True

    # Parker's public repository analysis has one immutable local receipt. A
    # source/provenance word plus Parker is specific enough to expose it.
    qtokens = set(tokenize(query))
    return "parker" in qtokens and bool(qtokens & INTENT_TERMS["source"])


def load_notes(include_history: bool, include_raw_sources: bool = False) -> dict[str, Note]:
    candidates = list(WIKI.rglob("*.md"))
    if include_history and ARCHIVE.exists():
        candidates.extend(ARCHIVE.rglob("*.md"))
    if include_raw_sources:
        candidates.extend(source_markdown_paths())

    notes: dict[str, Note] = {}
    UNREADABLE_NOTES.clear()
    for path in sorted(candidates):
        rel = relative_to_vault(path)
        if not include_history and rel == PATHS["log"]:
            continue
        if not include_history and rel.startswith("archief/"):
            continue

        try:
            text = path.read_text(encoding="utf-8-sig")
        except (UnicodeDecodeError, OSError):
            # One unreadable note must not take the whole router down, including
            # --self-test, which CLAUDE.md rule 11 prescribes. Mirror the
            # behaviour of brain-check.py: keep going and report the damage.
            UNREADABLE_NOTES.append(rel)
            continue
        meta, body = parse_markdown(text)
        status = str(meta.get("status", "")).casefold()
        note_type = str(meta.get("type", "")).casefold()
        if not include_history and (status in HISTORICAL_STATUSES or "tombstone" in note_type):
            continue

        aliases = meta.get("aliases", [])
        if not isinstance(aliases, list):
            aliases = [aliases] if aliases else []
        retrieval = meta.get("retrieval_terms", [])
        if not isinstance(retrieval, list):
            retrieval = [retrieval] if retrieval else []
        tags = meta.get("tags", [])
        if not isinstance(tags, list):
            tags = [tags] if tags else []

        title = first_title(body, path.stem)
        all_text = "\n".join([title, " ".join(map(str, aliases)), " ".join(map(str, retrieval)), body])
        note = Note(
            path=rel,
            title=title,
            meta=meta,
            body=body,
            all_text=all_text,
            tokens=set(tokenize(all_text)),
            title_tokens=set(tokenize(title)),
            alias_tokens=set(tokenize(" ".join(map(str, aliases)))),
            retrieval_tokens=set(tokenize(" ".join(map(str, retrieval)))),
            tag_tokens=set(tokenize(" ".join(map(str, tags)))),
        )
        notes[rel] = note
    return notes


def explicitly_requested_source_paths(query: str, notes: dict[str, Note]) -> list[str]:
    """Resolve exact source identifiers plus the dedicated Parker receipt."""
    qnorm = normalized(query).replace("\\", "/")
    matches: list[str] = []
    for path, note in notes.items():
        if not path.startswith("sources/"):
            continue
        source_path = VAULT / Path(path)
        if any(identifier in qnorm for identifier in source_identifiers(source_path, note)):
            matches.append(path)

    qtokens = set(tokenize(query))
    if "parker" in qtokens and PATHS["ai_repo_receipt"] in notes:
        matches.append(PATHS["ai_repo_receipt"])
    return list(dict.fromkeys(matches))


def detect_history(query: str, explicit: bool) -> bool:
    if explicit:
        return True
    qtokens = set(tokenize(query))
    if qtokens & INTENT_TERMS["history"]:
        return True
    return False


def detect_project(query: str, requested: str, intents: set[str]) -> str | None:
    if requested == "none":
        return None
    if requested == "nachtwinkel":
        return "nachtwinkel"
    if requested == "veyr":
        return "veyr"
    q = normalized(query)
    if any(term in q for term in ("nachtwinkel", "nightcoins", "shopcash", "night reborn", "night boss", "tycoon")):
        return "nachtwinkel"
    if "veyr" in q:
        return "veyr"
    if "history" in intents:
        return None
    if "source" in intents and q.find("transcript") >= 0:
        return None
    # VEYR is the declared active project. Brand, store and content questions without
    # another named project default to VEYR so "ons merk" routes correctly.
    project_intents = {
        "brand_core", "brand_identity", "brand_brain", "belonging", "audience", "creative",
        "store", "claims", "operations", "decision", "social_copy", "product_copy",
        "landing_page", "packaging", "persuasion", "ambassadors",
    }
    return "veyr" if intents & project_intents else None


def detect_intents(query: str, history: bool) -> set[str]:
    qtokens = set(tokenize(query))
    intents = {name for name, terms in INTENT_TERMS.items() if qtokens & terms}
    qnorm = normalized(query)
    # Dutch "toon" is both the noun "tone" and the imperative "show". Do not
    # turn "Toon de Parker-bron" into a VEYR brand-identity request.
    identity_hits = qtokens & INTENT_TERMS["brand_identity"]
    if identity_hits == {"toon"} and qnorm.startswith("toon "):
        intents.discard("brand_identity")
    if re.search(r"\bbrand[\s-]+brain\b", qnorm) or "merkbrein" in qtokens:
        intents.add("brand_brain")
    if re.search(r"\b(nog open|open vragen|wat staat open|wat is open|onbeslist|onopgelost)\b", qnorm):
        intents.add("decision")
    # A tool name mentioned in passing is not a question about the brain itself.
    # "Schrijf met Claude een Instagram-caption voor VEYR" used to route
    # github-ai-samenwerking and brein-architectuur above the real owners and
    # push veyr-doelgroep and creatieve-regie out of the pack entirely.
    # Ambiguous terms only carry the intent together with a second signal.
    # "plan" is both the Shopify plan and any ordinary plan. On its own, beside a
    # creative request, it must not turn the task into an operations lookup:
    # "Maak een videoscript-plan voor VEYR" used to return Current State only.
    if "operations" in intents and "creative" in intents:
        if (qtokens & INTENT_TERMS["operations"]) <= {"plan"}:
            intents.discard("operations")
    if "brain_system" in intents:
        ambiguous = qtokens & BRAIN_SYSTEM_AMBIGUOUS
        specific = (qtokens & INTENT_TERMS["brain_system"]) - BRAIN_SYSTEM_AMBIGUOUS
        if not specific and len(ambiguous) < 2:
            intents.discard("brain_system")
    identity_specific = {
        "branding", "positionering", "tone", "voice", "toon", "copy", "tagline",
        "slogan", "logo", "embleem", "wordmark", "naam", "lore",
    }
    if "brand_core" in intents and not (qtokens & identity_specific):
        intents.discard("brand_identity")
    # Permission/truth words such as "mag", "waar" and "echt" are only claim
    # axes when a product/material claim is actually present.
    if "claims" not in intents:
        intents.discard("claim_permission")
        intents.discard("claim_truth")
    if history:
        intents.add("history")
    if not intents:
        intents.add("general")
    return intents


def exact_alias_match(query: str, note: Note) -> bool:
    q = " ".join(tokenize(query, keep_stopwords=True))
    for alias in note.list_meta("aliases"):
        a = " ".join(tokenize(alias, keep_stopwords=True))
        if a and (f" {a} " in f" {q} " or f" {q} " in f" {a} "):
            return True
    return False


def route_for(query: str, project: str | None, intents: set[str]) -> tuple[list[str], dict[str, int], list[str]]:
    pinned: list[str] = []
    priority: dict[str, int] = {}
    reasons: list[str] = []

    def require(path: str, weight: int, reason: str) -> None:
        priority[path] = max(priority.get(path, 0), weight)
        reasons.append(f"{path}: {reason}")

    if project == "veyr" and "history" not in intents:
        pinned.append(PATHS["kernel"])

    qtokens = set(tokenize(query))
    qnorm = normalized(query)

    if project == "nachtwinkel":
        hub_weight = 2200 if intents & {"decision", "source", "history"} else 3300
        require(PATHS["nachtwinkel"], hub_weight, "canonical Nachtwinkel project owner")
        if qtokens & {"game", "spel", "tycoon", "nightcoins", "shopcash", "reborn"}:
            require(PATHS["nachtwinkel_game"], 3600, "Nachtwinkel game/loyalty detail owner")
        if "decision" in intents:
            require(PATHS["questions"], 3200, "unresolved-choice owner")
            require(PATHS["decisions"], 2900, "decision record")
            if qtokens & {"besloten", "beslist", "gekozen", "vastgelegd", "besluit"}:
                priority[PATHS["decisions"]] = 3700
                priority[PATHS["questions"]] = 1900
        if "source" in intents:
            require(PATHS["sources"], 3400, "source registry owner")
        if "history" in intents:
            require(PATHS["log"], 3400, "history explicitly requested")
        return pinned, priority, reasons

    if project == "veyr" and "trust_compliance" in intents:
        require(PATHS["launch_audit"], 3500, "most recent measured blocker audit")
        require(PATHS["trust"], 3300, "trust/compliance remediation owner")
        if qtokens & {
            "prijs", "prijzen", "prijsanker", "prijsarchitectuur", "prijsband",
            "korting", "doorstreep", "doorstreepprijs", "compareatprice", "marge",
        }:
            require(PATHS["pricing"], 3400, "price architecture owner")
        if qtokens & {"vertrouwensladder", "risicoladder", "ladder", "volgorde", "prioriteit"}:
            require(PATHS["trust_ladder"], 2700, "trust ladder")
            require(PATHS["risk_ladder"], 2600, "risk ladder")

    if project == "veyr" and "audience" in intents:
        require(PATHS["audience"], 2600, "canonical audience owner")

    if project == "veyr" and "brand_core" in intents:
        require(PATHS["kernel"], 2700, "canonical belief/feeling owner")
        if qtokens & {"waarom", "uitwerking", "onderbouw", "dragers", "framework", "toepassen", "implementeren"}:
            require(PATHS["doctrine"], 1800, "extended doctrine explicitly requested")

    if project == "veyr" and "brand_identity" in intents:
        require(PATHS["brand"], 2400, "canonical identity/logo/tone/copy-policy owner")

    if project == "veyr" and "brand_brain" in intents:
        require(PATHS["brand_brain"], 4300, "VEYR Brand Brain workflow/navigation owner")

    if project == "veyr" and "ambassadors" in intents:
        require(PATHS["ambassadors"], 3400, "ambassador program owner (rules, architecture, rollout state)")

    if "belonging" in intents:
        require(PATHS["binding"], 2500, "ethical brand-belonging framework")
        if project == "veyr":
            require(PATHS["doctrine"], 1700, "VEYR application of the six-drager framework")

    if "creative" in intents:
        require(PATHS["creative"], 2300, "creative method owner")
        if project == "veyr":
            require(PATHS["visuals"], 2200, "VEYR visual translation/QC owner")
            require(PATHS["content"], 2100, "VEYR storytelling/content owner")
            require(PATHS["audience"], 2050, "creative work must inherit the audience owner")
        if qtokens & {"foto", "fotografie", "productfoto", "image"}:
            require(PATHS["photography"], 2250, "product-photography method/QC owner")

    if "store" in intents:
        if project == "veyr":
            require(PATHS["store"], 2200, "store implementation context")
        require(PATHS["current"], 2350, "live/draft factual owner")

    if "operations" in intents:
        require(PATHS["current"], 2700, "canonical measured/declared operational state")

    if project == "veyr" and "claims" in intents:
        permission = "claim_permission" in intents
        truth = "claim_truth" in intents
        if permission and not truth:
            require(PATHS["brand"], 2700, "publication authority/copy policy owner")
            require(PATHS["evidence"], 2450, "evidence axis must accompany permission")
        elif truth and not permission:
            require(PATHS["evidence"], 2750, "material/product-truth owner")
            require(PATHS["brand"], 2200, "separate permission axis for context")
        else:
            require(PATHS["evidence"], 2650, "material/product-truth owner")
            require(PATHS["brand"], 2550, "publication authority/copy policy owner")
        # Material-class questions (what the alloy or coating *is*) get the sourced
        # knowledge note below the evidence and permission owners, never above.
        if qtokens & {
            "316l", "pvd", "legering", "staal", "steel", "zilver", "silver", "sterling",
            "verguld", "plated", "plating", "coating", "materiaalklasse", "hardheid",
            "nikkelafgifte", "roestvrij", "roestvast", "rhodineren", "chirurgisch",
        }:
            require(PATHS["material_knowledge"], 2300, "material-class knowledge with external sources")

    if project == "veyr" and "persuasion" in intents:
        require(PATHS["persuasion"], 2500, "VEYR persuasion framework (Wiebe levels graded)")
        require(PATHS["audience"], 2150, "persuasive copy must inherit the audience owner")

    if "decision" in intents:
        require(PATHS["questions"], 2450, "unresolved-choice owner")
        require(PATHS["decisions"], 2350, "decision record")
        require(PATHS["current"], 2200, "draft/live state check")

    if "source" in intents:
        require(PATHS["sources"], 3100, "source registry owner")
        if qtokens & {"transcript", "cult", "sekte", "congregation"}:
            require(PATHS["binding"], 2450, "source synthesis and safety context")

    if "history" in intents:
        require(PATHS["log"], 2600, "history explicitly requested")

    if "brain_system" in intents:
        require(PATHS["brain_architecture"], 3200, "canonical RAG/retrieval architecture owner")
        collaboration_terms = {
            "github", "git", "sync", "synchronisatie", "synchroniseren", "opencode",
            "claude", "codex", "agent", "agents", "harness", "parker", "ruflo",
            "openhuman", "starred",
        }
        if qtokens & collaboration_terms:
            require(PATHS["ai_collaboration"], 3600, "multi-AI Git/harness architecture owner")

    if "profile" in intents:
        require(PATHS["profile"], 3000, "canonical owner profile/work-style note")

    if "goals" in intents:
        require(PATHS["goals"], 3000, "canonical goals/budget owner")

    if project == "veyr" and "social_copy" in intents:
        priority.pop(PATHS["visuals"], None)
        require(PATHS["content"], 3500, "social copy inherits the content-function owner")
        require(PATHS["brand"], 3300, "social copy inherits tone/copy policy")
        require(PATHS["audience"], 2300, "social copy must address the audience owner")
        require(PATHS["creative"], 2000, "feeling-first creative method")

    if project == "veyr" and "product_copy" in intents:
        require(PATHS["brand"], 3500, "product copy inherits tone and publication policy")
        require(PATHS["catalog"], 3200, "product copy needs canonical catalog/product state")
        require(PATHS["audience"], 2200, "product copy must address the audience owner")

    if project == "veyr" and "landing_page" in intents:
        require(PATHS["content"], 3500, "landing page needs story and content function")
        require(PATHS["store"], 3300, "landing page needs store implementation context")
        require(PATHS["audience"], 2500, "landing page must address the audience owner")
        require(PATHS["creative"], 2400, "landing page follows feeling-first creative direction")

    if project == "veyr" and "packaging" in intents:
        require(PATHS["brand"], 3500, "packaging inherits official identity and copy policy")
        require(PATHS["visuals"], 3300, "packaging inherits the visual system")
        require(PATHS["audience"], 2200, "packaging must fit the audience owner")

    if project == "veyr" and qtokens & {"advertentie", "advertising", "advertorial", "ad"}:
        require(PATHS["creative"], 5000, "advertising starts with feeling-first creative direction")
        require(PATHS["visuals"], 3400, "advertising inherits the visual system")
        require(PATHS["content"], 3200, "advertising needs a content/story function")
        require(PATHS["audience"], 2300, "advertising must address the audience owner")

    if project == "veyr" and qtokens & {"drager", "dragers", "raamwerk", "zesdragers", "framework"}:
        require(PATHS["doctrine"], 3600, "extended VEYR doctrine owns application of the six carriers")
        require(PATHS["binding"], 3200, "ethical source framework and guardrails")

    if "decision" in intents and qtokens & {"besloten", "beslist", "gekozen", "vastgelegd", "besluit"}:
        require(PATHS["decisions"], 5000, "the query asks what was already decided")
        if PATHS["questions"] in priority:
            priority[PATHS["questions"]] = min(priority[PATHS["questions"]], 1900)

    # Fine-grained routing where broad words would otherwise compete.
    if project == "veyr" and qtokens & {"logo", "embleem", "wordmark", "toon", "copy", "tagline", "slogan"}:
        require(PATHS["brand"], 2650, "exact identity/copy intent")
    if project == "veyr" and qtokens & {"gevoel", "voelen", "voelt", "feel", "hoofdgedachte", "merkkern", "presence", "aanwezigheid"}:
        require(PATHS["kernel"], 2850, "exact central-belief/intended-feeling intent")
    if project == "veyr" and "hero" in qnorm and qtokens & {"kiezen", "keuze", "publiceren", "publish"}:
        require(PATHS["questions"], 3350, "hero publication is an unresolved choice")
        require(PATHS["decisions"], 2500, "older and draft directions must be reconciled")
        priority.pop(PATHS["store"], None)
    if project == "veyr" and "homepage" in qtokens and qtokens & {"video", "film", "concept", "creatief", "idee"}:
        # Current State is already foundational. A pure concept query should not
        # spend its task budget on store implementation notes.
        priority.pop(PATHS["store"], None)
        priority.pop(PATHS["current"], None)
        require(PATHS["creative"], 4400, "homepage-video query is primarily feeling-first creative direction")
        require(PATHS["visuals"], 3100, "homepage-video needs VEYR visual language")
        require(PATHS["content"], 3000, "homepage-video needs story/function")

    if "store" in intents and qtokens & {"live", "werkelijk", "verified"}:
        if not qtokens & {"maak", "concept", "ontwerp", "schrijf", "video", "film", "creatief", "idee"}:
            # A pure live-state lookup belongs to the measured snapshot, not to
            # implementation history or the creative stack.
            for path in (PATHS["creative"], PATHS["visuals"], PATHS["content"], PATHS["audience"]):
                priority.pop(path, None)
            priority.pop(PATHS["store"], None)
            require(PATHS["current"], 3600, "verified snapshot owns the factual store-state lookup")

    if "operations" in intents and qtokens & {"live", "werkelijk", "verified", "bewezen"}:
        # Measured state owns the answer. Store documentation is implementation
        # context and must not compete with the verified snapshot.
        priority.pop(PATHS["store"], None)

    # "Wat gebeurde op ..." should not load every current owner before history.
    if "history" in intents and ("gebeurde" in qtokens or re.search(r"\b20\d{2}[-/]", query)):
        priority[PATHS["log"]] = 3000

    # Explicit distinction in the two 18K golden queries.
    if project == "veyr" and ("18k" in qtokens or ("karaat" in qtokens and "goud" in qtokens)):
        if "mag" in qtokens or "toegestaan" in qtokens or "gebruiken" in qtokens:
            priority[PATHS["brand"]] = 3000
            priority[PATHS["evidence"]] = 2800
        if "werkelijk" in qtokens or "echt" in qtokens or "waar" in qtokens:
            priority[PATHS["evidence"]] = 3100
            priority[PATHS["brand"]] = 2600

    return pinned, priority, reasons


def status_weight(note: Note, intents: set[str]) -> int:
    status = note.status
    if status in {"current", "beslist", "live-geverifieerd", "accepted"}:
        return 30
    if status in {"active"}:
        return 18
    if status == "voorstel":
        if intents & {"creative", "brand_core", "brand_brain", "belonging", "decision"}:
            return 8
        return -18
    if status in {"in-draft", "draft"}:
        return 8 if intents & {"store", "decision", "creative"} else -25
    if status in HISTORICAL_STATUSES:
        return 5 if "history" in intents else -1000
    return 0


def score_note(
    query: str,
    qtokens: set[str],
    intents: set[str],
    note: Note,
    route_priority: dict[str, int],
) -> tuple[int, list[str]]:
    score = route_priority.get(note.path, 0)
    why: list[str] = []
    if score:
        why.append("intent-routed canonical/required note")

    if exact_alias_match(query, note):
        score += 420
        why.append("exact title/alias phrase")

    title_overlap = qtokens & note.title_tokens
    alias_overlap = qtokens & note.alias_tokens
    retrieval_overlap = qtokens & note.retrieval_tokens
    tag_overlap = qtokens & note.tag_tokens
    body_overlap = qtokens & note.tokens

    if title_overlap:
        score += 65 * len(title_overlap)
        why.append("title: " + ", ".join(sorted(title_overlap)))
    if alias_overlap:
        score += 52 * len(alias_overlap)
        why.append("aliases: " + ", ".join(sorted(alias_overlap)))
    if retrieval_overlap:
        score += 44 * len(retrieval_overlap)
        why.append("retrieval terms: " + ", ".join(sorted(retrieval_overlap)))
    if tag_overlap:
        score += 28 * len(tag_overlap)
        why.append("tags: " + ", ".join(sorted(tag_overlap)))
    if body_overlap:
        score += 8 * min(len(body_overlap), 10)
        if not why:
            why.append("body lexical match")

    requested_authorities: set[str] = set()
    for intent in intents:
        requested_authorities |= AUTHORITY_BY_INTENT.get(intent, set())
    note_authorities = set(note.list_meta("authority_for"))
    authority_matches = requested_authorities & note_authorities
    if authority_matches:
        score += 500 + 90 * len(authority_matches)
        why.append("authority_for: " + ", ".join(sorted(authority_matches)))

    prohibited = set(note.list_meta("not_authority_for"))
    if requested_authorities & prohibited:
        score -= 180
        why.append("not_authority_for penalty")

    sw = status_weight(note, intents)
    score += sw
    if sw > 0:
        why.append(f"status={note.status or 'unset'}")

    fact_query = bool(intents & {"audience", "operations", "claim_truth"})
    if fact_query and note.fact_carrier is False and note.path not in route_priority:
        score -= 220
        why.append("fact_carrier=false penalty")

    if note.path == PATHS["log"] and "history" not in intents:
        score -= 5000
    if note.path.startswith("archief/") and "history" not in intents:
        score -= 5000

    return score, why


def heading_hints(note: Note, query_tokens: set[str], query_text: str, limit: int = 3) -> list[str]:
    matches = list(re.finditer(r"(?m)^(#{2,3})\s+(.+?)\s*$", note.body))
    ranked: list[tuple[int, int, str]] = []
    date_match = re.search(r"\b20\d{2}-\d{2}-\d{2}\b", query_text)
    exact_date = date_match.group(0) if date_match else None
    for index, match in enumerate(matches):
        heading = match.group(2).strip()
        if normalized(heading) == "gerelateerd":
            continue
        end = matches[index + 1].start() if index + 1 < len(matches) else len(note.body)
        section = note.body[match.end():end]
        h_overlap = query_tokens & set(tokenize(heading))
        b_overlap = query_tokens & set(tokenize(section))
        score = 120 * len(h_overlap) + 8 * min(len(b_overlap), 12)
        if exact_date and exact_date in heading:
            score += 20000
        elif exact_date and exact_date in section:
            score += 10000
        if score:
            ranked.append((score, match.start(), heading))
    ranked.sort(key=lambda item: (-item[0], item[1]))
    return [heading for _, _, heading in ranked[:limit]]


def note_item(
    note: Note,
    score: int,
    why: Iterable[str],
    role: str,
    query_tokens: set[str] | None = None,
    query_text: str = "",
) -> dict[str, Any]:
    scopes = note.meta.get("verified_scopes")
    approx_tokens = max(1, round(len(note.all_text) / 3.6))
    if role == "foundational":
        read_mode = "mandatory-orientation"
        recommended_tokens = approx_tokens
    elif role == "foundational-answer-owner":
        read_mode = "already-loaded-foundation"
        recommended_tokens = 0
    elif role == "pinned-kernel" or approx_tokens <= 1800:
        read_mode = "full"
        recommended_tokens = approx_tokens
    else:
        read_mode = "targeted-headings-or-matching-rows"
        recommended_tokens = min(1200, approx_tokens)
    hints = heading_hints(note, query_tokens or set(), query_text) if read_mode.startswith("targeted") else []
    return {
        "file": note.path,
        "title": note.title,
        "knowledge_id": note.knowledge_id or None,
        "status": note.status or None,
        "confidence": note.meta.get("confidence") or None,
        "updated": note.meta.get("updated") or None,
        "verified_at": note.meta.get("verified_at") or None,
        "verified_scopes": scopes if isinstance(scopes, dict) else None,
        "review_after": note.meta.get("review_after") or None,
        "authority_for": note.list_meta("authority_for"),
        "fact_carrier": note.fact_carrier,
        "role": role,
        "read_mode": read_mode,
        "heading_hints": hints,
        "score": score,
        "reason": "; ".join(dict.fromkeys(why)) or role,
        "approx_tokens": approx_tokens,
        "recommended_read_tokens": recommended_tokens,
    }


def build_pack(query: str, limit: int, include_history: bool, project_arg: str) -> dict[str, Any]:
    history = detect_history(query, include_history)
    intents = detect_intents(query, history)
    raw_source_scope = explicit_raw_source_request(query)
    if raw_source_scope:
        intents.add("source")
    project = detect_project(query, project_arg, intents)
    notes = load_notes(history, include_raw_sources=raw_source_scope)
    pinned_paths, route_priority, route_reasons = route_for(query, project, intents)
    for path in explicitly_requested_source_paths(query, notes):
        route_priority[path] = max(route_priority.get(path, 0), 5000)
        route_reasons.append(f"{path}: immutable raw receipt explicitly requested")
    if history:
        date_match = re.search(r"\b(20\d{2}-\d{2}-\d{2})\b", query)
        if date_match:
            marker = date_match.group(1)
            for path, note in notes.items():
                if path.startswith("archief/") and marker in note.body:
                    route_priority[path] = max(route_priority.get(path, 0), 2500)
                    route_reasons.append(f"{path}: archive contains the requested date")
    # Project names route the query but should not make every note in that project
    # look semantically relevant.
    hint_tokens = set(tokenize(query))
    qtokens = hint_tokens - {"veyr", "nachtwinkel"}

    foundational_paths = [PATHS["current"], PATHS["hot"], PATHS["index"]]
    foundational = [
        note_item(notes[path], 0, ["mandatory orientation; normally already loaded"], "foundational", hint_tokens, query)
        for path in foundational_paths
        if path in notes
    ]

    pinned = [
        note_item(notes[path], 5000, ["project kernel pinned before task owners"], "pinned-kernel", hint_tokens, query)
        for path in pinned_paths
        if path in notes
    ]

    scored: list[tuple[int, str, list[str]]] = []
    for path, note in notes.items():
        if path in pinned_paths or path in foundational_paths:
            continue
        if project == "nachtwinkel" and path.startswith("wiki/projects/veyr/"):
            continue
        if project == "veyr" and path.startswith("wiki/projects/nachtwinkel/"):
            continue
        if project is None and path.startswith(("wiki/projects/veyr/", "wiki/projects/nachtwinkel/")):
            continue
        if history and ("gebeurde" in qtokens or re.search(r"\b20\d{2}[-/]", query)):
            if path != PATHS["log"] and not path.startswith("archief/"):
                continue
        if route_priority and path not in route_priority:
            # Once an intent has a canonical route, authority beats associative
            # similarity. Organic matches are only a fallback for unrouted tasks.
            continue
        score, why = score_note(query, qtokens, intents, note, route_priority)
        # A body-only match on one generic word is not a useful retrieval result.
        # Canonical routes, exact aliases and strong title/metadata matches clear
        # this threshold; incidental lexical noise does not.
        if score >= 500:
            scored.append((score, path, why))

    scored.sort(key=lambda item: (-item[0], item[1]))
    score_by_path = {path: (score, why) for score, path, why in scored}

    # Reserve slots for routed owners first. The previous replacement pass could
    # evict one required owner while inserting another and kept stale bookkeeping.
    # This construction makes required-set completeness deterministic.
    must_include = [
        path for path, weight in sorted(route_priority.items(), key=lambda item: -item[1])
        if weight >= 2000 and path in notes and path not in pinned_paths and path not in foundational_paths
    ]
    omitted_required = must_include[limit:]
    selected: list[dict[str, Any]] = []
    selected_paths: set[str] = set()

    # A foundational note can still own the answer, but it is already in memory:
    # expose that role without spending a task slot or charging its tokens twice.
    for path in foundational_paths:
        if path not in notes or route_priority.get(path, 0) < 2000:
            continue
        score, why = score_note(query, qtokens, intents, notes[path], route_priority)
        selected.append(note_item(notes[path], score, why, "foundational-answer-owner", hint_tokens, query))
        selected_paths.add(path)

    for path in must_include[:limit]:
        score, why = score_by_path.get(path) or score_note(query, qtokens, intents, notes[path], route_priority)
        role = "answer-owner" if route_priority[path] >= 2600 else "required-support"
        selected.append(note_item(notes[path], score, why, role, hint_tokens, query))
        selected_paths.add(path)

    task_selected_count = len([item for item in selected if item["role"] != "foundational-answer-owner"])
    for score, path, why in scored:
        if task_selected_count >= limit:
            break
        if path in selected_paths:
            continue
        selected.append(note_item(notes[path], score, why, "support", hint_tokens, query))
        selected_paths.add(path)
        task_selected_count += 1
    selected.sort(key=lambda item: (-item["score"], item["file"]))

    foundational_tokens = sum(item["approx_tokens"] for item in foundational)
    task_items = pinned + [item for item in selected if item["role"] != "foundational-answer-owner"]
    full_note_tokens = sum(item["approx_tokens"] for item in task_items)
    recommended_task_tokens = sum(item["recommended_read_tokens"] for item in task_items)
    route_reasons = [
        reason for reason in route_reasons
        if reason.split(":", 1)[0] in route_priority
    ]
    exclusions = (
        ["unmatched sources/** (only explicitly requested raw receipts are eligible)"]
        if raw_source_scope
        else ["sources/** (raw sources; use the registry/synthesis first)"]
    )
    if not history:
        exclusions += ["wiki/log.md", "archief/**", "historical/superseded/tombstone notes"]
    metadata_warnings = [
        f"{item['file']}: canonical result has no lifecycle status"
        for item in pinned + selected
        if item["role"] in {"pinned-kernel", "answer-owner", "foundational-answer-owner"} and not item["status"]
    ]
    return {
        "query": query,
        "project": project,
        "intents": sorted(intents),
        "history_scope": history,
        "raw_source_scope": raw_source_scope,
        "default_exclusions": exclusions,
        "foundational": foundational,
        "pinned": pinned,
        "selected": selected,
        "omitted_required": omitted_required,
        "metadata_warnings": metadata_warnings,
        # This is deliberately labelled as the *full-note* cost. The router is a
        # manifest: read the owner note fully when compact, otherwise jump to the
        # matching heading/row instead of blindly concatenating every file.
        "full_note_cost_if_all_read": full_note_tokens,
        "recommended_task_read_tokens": recommended_task_tokens,
        "foundational_orientation_tokens": foundational_tokens,
        "cold_total_if_foundation_plus_full_task_notes": foundational_tokens + full_note_tokens,
        "routing_trace": route_reasons,
        # An empty "Selected task notes" list reads like "nothing is relevant",
        # which is not the same as "the router found no route". Say which it is.
        "route_status": (
            "routed" if selected
            else ("kernel-only" if pinned else "no-route")
        ),
        "unreadable_notes": list(UNREADABLE_NOTES),
    }


GOLDEN_CASES = [
    # Regression: an incidental tool name must not turn a creative task into a
    # question about the brain's own architecture.
    {
        "query": "Schrijf met Claude een Instagram-caption voor VEYR",
        "pinned": PATHS["kernel"],
        "required": {PATHS["content"], PATHS["audience"]},
        "forbidden": {PATHS["brain_architecture"], PATHS["ai_collaboration"], PATHS["log"]},
    },
    # ... while a genuine multi-AI/Git question still reaches its owner.
    {
        "query": "Hoe werkt de multi-AI harness en de Git-sync?",
        "required": {PATHS["ai_collaboration"]},
    },
    # Regression: a video script is creative work, and the generic word "plan"
    # must not turn it into an operations lookup. Both phrasings used to fail:
    # "videoscript" was in no term list, and "plan" pulled intent=operations.
    {
        "query": "Maak een videoscript voor VEYR",
        "pinned": PATHS["kernel"],
        "required": {PATHS["creative"], PATHS["content"]},
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Maak een volledig uitgewerkt videoscript-plan voor VEYR",
        "pinned": PATHS["kernel"],
        "required": {PATHS["creative"], PATHS["visuals"]},
        "forbidden": {PATHS["log"]},
    },
    # Regression: the trust/compliance layer must be reachable at all. Before
    # 2026-08-24 these queries returned an empty pack without any warning.
    {
        "query": "Wat is de VEYR prijsarchitectuur?",
        "required": {PATHS["pricing"]},
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Welke blockers staan er live op de VEYR-storefront?",
        "required": {PATHS["launch_audit"]},
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Hoe moet VEYR voelen?",
        "pinned": PATHS["kernel"],
        "forbidden": {PATHS["doctrine"], PATHS["log"]},
        "expected_status": {PATHS["kernel"]: "beslist"},
        "max_recommended_task_tokens": 1500,
        "max_task_notes": 1,
    },
    {
        "query": "Wat is de hoofdgedachte van VEYR?",
        "pinned": PATHS["kernel"],
        "forbidden": {PATHS["doctrine"], PATHS["log"]},
    },
    {
        "query": "Wie is de doelgroep van VEYR?",
        "pinned": PATHS["kernel"],
        "primary": PATHS["audience"],
        "forbidden": {PATHS["log"]},
        "expected_status": {PATHS["audience"]: "beslist"},
    },
    {
        "query": "Maak een creatief homepage-video concept voor VEYR",
        "pinned": PATHS["kernel"],
        "primary": PATHS["creative"],
        "required": {PATHS["creative"], PATHS["visuals"], PATHS["content"]},
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Maak VEYR-copy in de juiste tone of voice",
        "pinned": PATHS["kernel"],
        "primary": PATHS["brand"],
    },
    {
        "query": "Welke retourtermijn staat live?",
        "primary": PATHS["current"],
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Welk Shopify-plan draait werkelijk?",
        "primary": PATHS["current"],
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Mag VEYR 18K Gold gebruiken?",
        "primary": PATHS["brand"],
        "required": {PATHS["evidence"]},
    },
    {
        "query": "Is dit werkelijk 18-karaats goud?",
        "primary": PATHS["evidence"],
        "required": {PATHS["brand"]},
    },
    {
        "query": "Welke homepagehero publiceren we?",
        "primary": PATHS["questions"],
        "required": {PATHS["decisions"], PATHS["current"]},
    },
    {
        "query": "Hoe bouwen we merktrouw zonder manipulatie?",
        "primary": PATHS["binding"],
        "required": {PATHS["doctrine"]},
    },
    {
        "query": "Hoe moet VEYR voelen en welke merktrouwrituelen passen daarbij?",
        "pinned": PATHS["kernel"],
        "primary": PATHS["binding"],
        "required": {PATHS["doctrine"]},
    },
    {
        "query": "Waar komt het zes-dragers-raamwerk uit het transcript vandaan?",
        "primary": PATHS["sources"],
        "required": {PATHS["binding"]},
    },
    {
        "query": "Wat gebeurde op 2026-08-08?",
        "primary": PATHS["log"],
        "required": {"archief/log-detail-2026-08.md"},
        "history": True,
        "expected_status": {"archief/log-detail-2026-08.md": "historical"},
    },
    {
        "query": "Wat staat live op 2026-08-22?",
        "primary": PATHS["current"],
        "history": False,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Wat is de actuele retourtermijn op 22 augustus?",
        "primary": PATHS["current"],
        "history": False,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Schrijf copy voor Nachtwinkel",
        "primary": PATHS["nachtwinkel"],
        "history": False,
        "forbidden": {PATHS["kernel"], PATHS["brand"], PATHS["content"], PATHS["visuals"]},
    },
    {
        "query": "Maak een creatieve game-video voor Nachtwinkel",
        "primary": PATHS["nachtwinkel_game"],
        "required": {PATHS["nachtwinkel"]},
        "history": False,
        "forbidden": {PATHS["kernel"], PATHS["brand"], PATHS["content"], PATHS["visuals"]},
    },
    {
        "query": "Welke hero is live?",
        "primary": PATHS["current"],
        "history": False,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Hoe werkt het RAG-systeem?",
        "primary": PATHS["brain_architecture"],
        "history": False,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Hoe is het VEYR Brand Brain georganiseerd?",
        "pinned": PATHS["kernel"],
        "primary": PATHS["brand_brain"],
        "history": False,
        "forbidden": {PATHS["log"], PATHS["ai_repo_receipt"]},
        "expected_status": {PATHS["brand_brain"]: "voorstel"},
    },
    {
        "query": "Hoe synchroniseren Codex, Claude Code en OpenCode via GitHub?",
        "primary": PATHS["ai_collaboration"],
        "required": {PATHS["brain_architecture"]},
        "history": False,
        "forbidden": {PATHS["log"], PATHS["ai_repo_receipt"]},
    },
    {
        "query": "Open source-ai-brain-repository-audit-2026-08-24",
        "primary": PATHS["ai_repo_receipt"],
        "required": {PATHS["sources"]},
        "history": False,
        "raw_source": True,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Toon de Parker Brain-provenance en bronreceipt",
        "primary": PATHS["ai_repo_receipt"],
        "required": {PATHS["ai_collaboration"], PATHS["sources"]},
        "history": False,
        "raw_source": True,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Wat is mijn persoonlijke profiel en werkstijl?",
        "primary": PATHS["profile"],
        "history": False,
    },
    {
        "query": "Hoe werkt het ambassadorprogramma en wanneer wordt een commissie uitbetaald?",
        "primary": PATHS["ambassadors"],
        "history": False,
        "forbidden": {PATHS["log"]},
    },
    {
        "query": "Wat zijn mijn doelen en budget?",
        "primary": PATHS["goals"],
        "history": False,
    },
    {
        "query": "Open de homepage-preview",
        "history": False,
        "forbidden": {PATHS["questions"], PATHS["decisions"]},
    },
    {
        "query": "Waar komt het transcript vandaan?",
        "primary": PATHS["sources"],
        "history": False,
        "forbidden": {PATHS["brand"], PATHS["evidence"]},
    },
    {
        "query": "Maak een creatieve video",
        "primary": PATHS["creative"],
        "project": "none",
        "history": False,
        "forbidden": {PATHS["kernel"], PATHS["visuals"], PATHS["content"]},
    },
    {
        "query": "Hoe moet ons merk voelen?",
        "pinned": PATHS["kernel"],
        "history": False,
        "forbidden": {PATHS["brand"], PATHS["doctrine"]},
        "expected_status": {PATHS["kernel"]: "beslist"},
        "max_recommended_task_tokens": 1500,
        "max_task_notes": 1,
    },
    {
        "query": "Schrijf een Instagram-caption voor VEYR",
        "primary": PATHS["content"],
        "required": {PATHS["brand"], PATHS["audience"], PATHS["creative"]},
        "max_recommended_task_tokens": 6500,
        "max_task_notes": 5,
    },
    {
        "query": "Schrijf een productbeschrijving voor VEYR",
        "primary": PATHS["brand"],
        "required": {PATHS["catalog"], PATHS["audience"]},
        "max_recommended_task_tokens": 5000,
        "max_task_notes": 4,
    },
    {
        "query": "Bedenk een landingpage voor VEYR",
        "primary": PATHS["content"],
        "required": {PATHS["store"], PATHS["audience"], PATHS["creative"]},
        "max_recommended_task_tokens": 6500,
        "max_task_notes": 5,
    },
    {
        "query": "Ontwerp de VEYR-verpakking",
        "primary": PATHS["brand"],
        "required": {PATHS["visuals"], PATHS["audience"]},
        "max_recommended_task_tokens": 5000,
        "max_task_notes": 4,
    },
    {
        "query": "Maak een advertentie voor VEYR",
        "primary": PATHS["creative"],
        "required": {PATHS["visuals"], PATHS["content"], PATHS["audience"]},
        "max_recommended_task_tokens": 6500,
        "max_task_notes": 5,
    },
    {
        "query": "Pas de zes dragers toe op VEYR",
        "primary": PATHS["doctrine"],
        "required": {PATHS["binding"]},
        "max_recommended_task_tokens": 4000,
        "max_task_notes": 3,
    },
    {
        "query": "Wat is er besloten over het VEYR-logo?",
        "primary": PATHS["decisions"],
        "required": {PATHS["brand"]},
        "max_recommended_task_tokens": 5000,
        "max_task_notes": 4,
    },
    {
        "query": "Hoe werkt NightCoins?",
        "primary": PATHS["nachtwinkel_game"],
        "required": {PATHS["nachtwinkel"]},
        "forbidden": {PATHS["kernel"], PATHS["brand"]},
    },
    {
        "query": "Waar komt de Nachtwinkel-mastercontext vandaan?",
        "primary": PATHS["sources"],
        "required": {PATHS["nachtwinkel"]},
        "forbidden": {PATHS["kernel"]},
    },
    {
        "query": "Wat is nog open voor Nachtwinkel?",
        "primary": PATHS["questions"],
        "required": {PATHS["nachtwinkel"]},
        "forbidden": {PATHS["kernel"]},
    },
    # 2026-09-05: material-CLASS knowledge (what 316L/PVD are, with external
    # sources) routes to the kennis note, but never above the two claim owners:
    # product evidence and copy permission must accompany it.
    {
        "query": "Wat is 316L precies en mag ik PVD op de site zeggen?",
        "pinned": PATHS["kernel"],
        "required": {PATHS["material_knowledge"], PATHS["brand"], PATHS["evidence"]},
        "forbidden": {PATHS["log"]},
    },
    # Persuasive copy work routes to the graded persuasion framework and must
    # inherit the audience owner; it never reaches raw sources or the log.
    {
        "query": "Schrijf overtuigende copy voor de nieuwe materiaalsectie op de homepage",
        "pinned": PATHS["kernel"],
        "required": {PATHS["persuasion"], PATHS["audience"], PATHS["brand"]},
        "forbidden": {PATHS["log"]},
    },
]


def self_test() -> int:
    failures: list[str] = []
    details: list[dict[str, Any]] = []

    # A renamed or moved note used to disappear from routing without any error:
    # the PATHS entry simply never matched again. Fail the suite instead.
    for key, rel in sorted(PATHS.items()):
        if not (VAULT / rel).is_file():
            failures.append(f"PATHS[{key!r}] points at a missing file: {rel}")

    for case in GOLDEN_CASES:
        pack = build_pack(
            case["query"],
            limit=5,
            include_history=case.get("history", False),
            project_arg=case.get("project", "auto"),
        )
        pinned_paths = [item["file"] for item in pack["pinned"]]
        selected_paths = [item["file"] for item in pack["selected"]]
        visible = set(pinned_paths + selected_paths)
        visible_items = {item["file"]: item for item in pack["pinned"] + pack["selected"]}

        if case.get("pinned") and case["pinned"] not in pinned_paths:
            failures.append(f"{case['query']}: missing pinned {case['pinned']}")
        if "history" in case and pack["history_scope"] is not bool(case["history"]):
            failures.append(
                f"{case['query']}: history={pack['history_scope']}, expected={bool(case['history'])}"
            )
        if "raw_source" in case and pack["raw_source_scope"] is not bool(case["raw_source"]):
            failures.append(
                f"{case['query']}: raw_source={pack['raw_source_scope']}, "
                f"expected={bool(case['raw_source'])}"
            )
        if case.get("primary"):
            if not selected_paths or selected_paths[0] != case["primary"]:
                failures.append(
                    f"{case['query']}: primary={selected_paths[0] if selected_paths else None}, expected={case['primary']}"
                )
        missing = set(case.get("required", set())) - visible
        if missing:
            failures.append(f"{case['query']}: missing required {sorted(missing)}")
        leaked = set(case.get("forbidden", set())) & visible
        if leaked:
            failures.append(f"{case['query']}: forbidden leakage {sorted(leaked)}")

        for path, expected in case.get("expected_status", {}).items():
            actual = visible_items.get(path, {}).get("status")
            if actual != expected:
                failures.append(f"{case['query']}: status {path}={actual}, expected={expected}")

        max_tokens = case.get("max_recommended_task_tokens")
        if max_tokens is not None and pack["recommended_task_read_tokens"] > max_tokens:
            failures.append(
                f"{case['query']}: recommended tokens={pack['recommended_task_read_tokens']}, max={max_tokens}"
            )
        max_notes = case.get("max_task_notes")
        task_notes = len(pack["pinned"]) + len(
            [item for item in pack["selected"] if item["role"] != "foundational-answer-owner"]
        )
        if max_notes is not None and task_notes > max_notes:
            failures.append(f"{case['query']}: task notes={task_notes}, max={max_notes}")

        if not pack["history_scope"]:
            bad = [path for path in visible if path == PATHS["log"] or path.startswith("archief/")]
            if bad:
                failures.append(f"{case['query']}: current-query history leakage {bad}")
        if not pack["raw_source_scope"]:
            bad = [path for path in visible if path.startswith("sources/")]
            if bad:
                failures.append(f"{case['query']}: implicit-query raw-source leakage {bad}")

        details.append({
            "query": case["query"],
            "pinned": pinned_paths,
            "top": selected_paths[:5],
            "full_note_cost": pack["full_note_cost_if_all_read"],
        })

    report = {
        "cases": len(GOLDEN_CASES),
        "passed": len(GOLDEN_CASES) - len({failure.split(":", 1)[0] for failure in failures}),
        "failures": failures,
        "details": details,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 1 if failures else 0


def human_output(pack: dict[str, Any]) -> str:
    lines = [
        f"BRAIN CONTEXT — {pack['query']}",
        f"project={pack['project']} · intents={', '.join(pack['intents'])} · "
        f"history={pack['history_scope']} · raw_sources={pack['raw_source_scope']}",
        "",
        "Foundational (already mandatory):",
    ]
    for item in pack["foundational"]:
        lines.append(f"  - {item['file']} — {item['reason']}")
    lines.append("Pinned kernel:")
    for item in pack["pinned"]:
        lines.append(f"  - {item['file']} [{item['status']}] — {item['reason']}")
    if pack.get("unreadable_notes"):
        lines.append(
            "WARNING — unreadable notes skipped this run: "
            + ", ".join(pack["unreadable_notes"])
        )
    lines.append("Selected task notes:")
    if not pack["selected"]:
        lines.append(
            "  (none) — NO ROUTE FOUND for this task. This is not evidence that "
            "nothing is relevant. Fall back to wiki/index.md and pick the owner by hand, "
            "then add a route so the next agent does not hit the same hole."
        )
    for index, item in enumerate(pack["selected"], start=1):
        lines.append(
            f"  {index}. {item['file']} [{item['status']}] score={item['score']} role={item['role']}\n"
            f"     {item['reason']} · read={item['read_mode']}"
        )
        if item["heading_hints"]:
            lines.append("     target: " + " · ".join(item["heading_hints"]))
        freshness = []
        if item["verified_at"]:
            freshness.append("verified_at=" + str(item["verified_at"]))
        if item["verified_scopes"]:
            freshness.append(
                "scopes=" + ", ".join(f"{key}:{value}" for key, value in item["verified_scopes"].items())
            )
        elif item["updated"]:
            freshness.append("updated=" + str(item["updated"]))
        if freshness:
            lines.append("     " + " · ".join(freshness))
    lines.append("")
    if pack["omitted_required"]:
        lines.append("WARNING — --limit is too low; omitted required owners: " + ", ".join(pack["omitted_required"]))
    for warning in pack["metadata_warnings"]:
        lines.append("WARNING — " + warning)
    lines.append(
        f"Recommended task read: ~{pack['recommended_task_read_tokens']} tokens; "
        f"full task notes: ~{pack['full_note_cost_if_all_read']}; "
        f"foundation: ~{pack['foundational_orientation_tokens']}; "
        f"cold total if everything is opened: ~{pack['cold_total_if_foundation_plus_full_task_notes']}"
    )
    if pack["default_exclusions"]:
        lines.append("Excluded by default: " + ", ".join(pack["default_exclusions"]))
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Build an authority-aware local context pack.")
    parser.add_argument("query", nargs="?", help="Task or question to route")
    parser.add_argument("--query", dest="query_flag", help="Task or question to route")
    parser.add_argument("--limit", type=int, default=4, help="Maximum selected task notes (default: 4)")
    parser.add_argument("--history", action="store_true", help="Allow log/archive retrieval")
    parser.add_argument("--project", choices=["auto", "veyr", "nachtwinkel", "none"], default="auto")
    parser.add_argument("--json", action="store_true", help="Emit JSON")
    parser.add_argument("--self-test", action="store_true", help="Run golden retrieval regression tests")
    args = parser.parse_args()

    if args.self_test:
        return self_test()

    query = args.query_flag or args.query
    if not query:
        parser.error("provide a query or use --self-test")
    if args.limit < 1 or args.limit > 12:
        parser.error("--limit must be between 1 and 12")

    pack = build_pack(query, args.limit, args.history, args.project)
    if args.json:
        print(json.dumps(pack, ensure_ascii=False, indent=2))
    else:
        print(human_output(pack))
    return 0


if __name__ == "__main__":
    sys.exit(main())
