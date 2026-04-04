from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd
from joblib import dump, load
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB


BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "labeled_cyber_data.json"
MODEL_PATH = BASE_DIR / "naive_bayes_model.joblib"
VECTORIZER_PATH = BASE_DIR / "tfidf_vectorizer.joblib"
METADATA_PATH = BASE_DIR / "model_metadata.json"


def load_dataset() -> pd.DataFrame:
    with DATASET_PATH.open("r", encoding="utf-8") as dataset_file:
        dataset = json.load(dataset_file)

    frame = pd.DataFrame(dataset)

    if "text" not in frame.columns or "label" not in frame.columns:
        raise ValueError("Dataset must contain 'text' and 'label' fields")

    frame = frame.dropna(subset=["text", "label"]).copy()
    frame["text"] = frame["text"].astype(str).str.strip()
    frame["label"] = frame["label"].astype(str).str.strip()
    frame = frame[(frame["text"] != "") & (frame["label"] != "")]
    frame = frame.drop_duplicates(subset=["text", "label"]).reset_index(drop=True)

    if frame.empty:
        raise ValueError("Dataset is empty after validation")

    return frame.reset_index(drop=True)


def train_and_save_model() -> tuple[MultinomialNB, TfidfVectorizer, dict]:
    frame = load_dataset()

    with DATASET_PATH.open("r", encoding="utf-8") as dataset_file:
        raw_dataset_size = len(json.load(dataset_file))

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
    features = vectorizer.fit_transform(frame["text"])

    model = MultinomialNB(alpha=0.3)
    model.fit(features, frame["label"])

    metadata = {
        "dataset_size": int(len(frame)),
        "raw_dataset_size": int(raw_dataset_size),
        "labels": sorted(frame["label"].unique().tolist()),
        "vectorizer": "TfidfVectorizer",
        "model": "MultinomialNB",
    }

    value_counts = frame["label"].value_counts()
    if len(frame) >= 10 and value_counts.min() >= 2:
        X_train, X_test, y_train, y_test = train_test_split(
            frame["text"],
            frame["label"],
            test_size=0.2,
            random_state=42,
            stratify=frame["label"],
        )

        eval_vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
        X_train_vec = eval_vectorizer.fit_transform(X_train)
        X_test_vec = eval_vectorizer.transform(X_test)

        eval_model = MultinomialNB(alpha=0.3)
        eval_model.fit(X_train_vec, y_train)
        y_pred = eval_model.predict(X_test_vec)

        metadata["evaluation"] = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

    dump(model, MODEL_PATH)
    dump(vectorizer, VECTORIZER_PATH)
    METADATA_PATH.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    return model, vectorizer, metadata


def model_cache_is_fresh() -> bool:
    if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists() or not METADATA_PATH.exists():
        return False

    dataset_mtime = DATASET_PATH.stat().st_mtime
    script_mtime = Path(__file__).stat().st_mtime
    required_mtime = max(dataset_mtime, script_mtime)
    return all(path.stat().st_mtime >= required_mtime for path in (MODEL_PATH, VECTORIZER_PATH, METADATA_PATH))


def load_or_train_model() -> tuple[MultinomialNB, TfidfVectorizer, dict]:
    if model_cache_is_fresh():
        metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))
        return load(MODEL_PATH), load(VECTORIZER_PATH), metadata

    return train_and_save_model()


def predict_attack(text: str) -> dict:
    model, vectorizer, metadata = load_or_train_model()
    vectorized = vectorizer.transform([text])
    probabilities = model.predict_proba(vectorized)[0]

    best_index = int(probabilities.argmax())
    label = str(model.classes_[best_index])
    confidence = float(probabilities[best_index]) * 100

    top_predictions = sorted(
        (
            {
                "label": str(model.classes_[index]),
                "confidence": round(float(probability) * 100, 2),
            }
            for index, probability in enumerate(probabilities)
        ),
        key=lambda item: item["confidence"],
        reverse=True,
    )[:3]

    return {
        "ok": True,
        "label": label,
        "confidence": round(confidence, 2),
        "top_predictions": top_predictions,
        "dataset_size": metadata.get("dataset_size", 0),
        "labels": metadata.get("labels", []),
    }


def main() -> None:
    try:
        raw_input = sys.stdin.read().strip()
        payload = json.loads(raw_input) if raw_input else {}
        text = str(payload.get("text", "")).strip()

        if len(text) < 3:
            raise ValueError("Text input is required")

        result = predict_attack(text)
        print(json.dumps(result))
    except Exception as error:  # pragma: no cover - CLI failure path
        print(json.dumps({"ok": False, "error": str(error)}))
        raise SystemExit(1)


if __name__ == "__main__":
    main()