import re
import string
import contractions
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords, wordnet
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk import pos_tag

for resource in ["punkt", "punkt_tab", "stopwords", "wordnet", "averaged_perceptron_tagger", "averaged_perceptron_tagger_eng"]:
    try:
        nltk.download(resource, quiet=True)
    except Exception:
        pass

stemmer = PorterStemmer()
lemmatizer = WordNetLemmatizer()
STOPWORDS = set(stopwords.words("english"))

STEP_LABELS = {
    "lowercase": "Lowercase",
    "remove_urls": "Remove URLs & HTML",
    "expand_contractions": "Expand Contractions",
    "remove_numbers": "Remove Numbers",
    "remove_punctuation": "Remove Punctuation",
    "tokenize": "Tokenize",
    "remove_stopwords": "Remove Stopwords",
    "stem": "Stemming (Porter)",
    "lemmatize": "Lemmatization (WordNet)",
}

ALL_STEPS = list(STEP_LABELS.keys())


def _get_wordnet_pos(tag):
    if tag.startswith("J"):
        return wordnet.ADJ
    if tag.startswith("V"):
        return wordnet.VERB
    if tag.startswith("R"):
        return wordnet.ADV
    return wordnet.NOUN


def run_pipeline(text: str, steps: list[str]) -> dict:
    """
    Run only the requested steps in fixed NLP order.
    Returns stages list and summary stats.
    """
    ordered_steps = [s for s in ALL_STEPS if s in steps]
    stages = []

    # Work with a single string until tokenize fires, then a list of tokens
    current_text = text
    tokens: list[str] | None = None  # None = not yet tokenized

    def snapshot_tokens() -> list[str]:
        if tokens is not None:
            return list(tokens)
        return word_tokenize(current_text) if current_text.strip() else []

    prev_tokens = word_tokenize(text) if text.strip() else []

    for step in ordered_steps:
        before_tokens = list(tokens) if tokens is not None else word_tokenize(current_text) if current_text.strip() else []

        if step == "lowercase":
            if tokens is not None:
                tokens = [t.lower() for t in tokens]
            else:
                current_text = current_text.lower()

        elif step == "remove_urls":
            pattern = re.compile(r"https?://\S+|www\.\S+|<[^>]+>")
            if tokens is not None:
                tokens = [t for t in tokens if not pattern.fullmatch(t)]
            else:
                current_text = pattern.sub("", current_text)

        elif step == "expand_contractions":
            if tokens is not None:
                expanded = []
                for t in tokens:
                    exp = contractions.fix(t)
                    expanded.extend(exp.split())
                tokens = expanded
            else:
                current_text = contractions.fix(current_text)

        elif step == "remove_numbers":
            if tokens is not None:
                tokens = [t for t in tokens if not re.fullmatch(r"\d+[\d,\.]*", t)]
            else:
                current_text = re.sub(r"\b\d+[\d,\.]*\b", "", current_text)

        elif step == "remove_punctuation":
            table = str.maketrans("", "", string.punctuation)
            if tokens is not None:
                cleaned = [t.translate(table) for t in tokens]
                tokens = [t for t in cleaned if t]
            else:
                current_text = current_text.translate(table)

        elif step == "tokenize":
            if tokens is None:
                tokens = word_tokenize(current_text) if current_text.strip() else []

        elif step == "remove_stopwords":
            if tokens is None:
                tokens = word_tokenize(current_text) if current_text.strip() else []
            tokens = [t for t in tokens if t.lower() not in STOPWORDS]

        elif step == "stem":
            if tokens is None:
                tokens = word_tokenize(current_text) if current_text.strip() else []
            tokens = [stemmer.stem(t) for t in tokens]

        elif step == "lemmatize":
            if tokens is None:
                tokens = word_tokenize(current_text) if current_text.strip() else []
            tagged = pos_tag(tokens)
            tokens = [lemmatizer.lemmatize(t, _get_wordnet_pos(pos)) for t, pos in tagged]

        after_tokens = list(tokens) if tokens is not None else word_tokenize(current_text) if current_text.strip() else []

        stage_chips = _diff_tokens(before_tokens, after_tokens)
        stages.append({"step": step, "label": STEP_LABELS[step], "tokens": stage_chips})

    final_tokens = list(tokens) if tokens is not None else word_tokenize(current_text) if current_text.strip() else []
    original_count = len(prev_tokens)
    final_count = len(final_tokens)
    reduction = round((1 - final_count / original_count) * 100, 1) if original_count else 0

    return {
        "stages": stages,
        "stats": {
            "original": original_count,
            "final": final_count,
            "reduction": reduction,
        },
        "final_text": " ".join(final_tokens),
    }


def _diff_tokens(before: list[str], after: list[str]) -> list[dict]:
    """Produce token chips with status: kept | removed | modified."""
    chips = []
    before_set = set(before)
    after_set = set(after)

    # Tokens that were removed
    removed = [t for t in before if t not in after_set]
    kept_or_modified = after

    # Simple heuristic: if token appears in after but changed form → modified
    before_lower = {t.lower(): t for t in before}
    for t in kept_or_modified:
        if t in before_set:
            chips.append({"text": t, "status": "kept"})
        elif t.lower() in before_lower:
            chips.append({"text": t, "status": "modified", "original": before_lower[t.lower()]})
        else:
            chips.append({"text": t, "status": "modified"})

    for t in removed:
        chips.append({"text": t, "status": "removed"})

    return chips
