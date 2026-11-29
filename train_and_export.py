import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split


def export_tree(tree):
    t = tree.tree_
    return {
        "children_left": t.children_left.tolist(),
        "children_right": t.children_right.tolist(),
        "feature": t.feature.tolist(),
        "threshold": [round(float(x), 4) for x in t.threshold.tolist()],
        "value": [round(float(x[0][0]), 4) for x in t.value.tolist()],
    }


def main():
    root = Path(__file__).resolve().parent
    csv_path = root / "data" / "student_habits_performance.csv"
    df = pd.read_csv(csv_path)

    df["ptj_encoded"] = (df["part_time_job"].astype(str).str.strip() == "Yes").astype(int)
    features = [
        "study_hours_per_day",
        "attendance_percentage",
        "mental_health_rating",
        "sleep_hours",
        "ptj_encoded",
    ]
    X = df[features].values
    y = df["exam_score"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=40,
        max_depth=7,
        min_samples_leaf=3,
        random_state=42,
    )
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    r2 = r2_score(y_test, preds)
    mae = mean_absolute_error(y_test, preds)
    print(f"R2: {r2:.4f}, MAE: {mae:.2f}")

    # Save pkl for original Streamlit app
    joblib.dump(model, root / "original_streamlit" / "best_model.pkl")

    # Export JSON model for Cloudflare Pages / Workers
    importances = [round(float(x) * 100, 1) for x in model.feature_importances_]
    model_json = {
        "model_type": "RandomForestRegressor",
        "features": features,
        "feature_labels": [
            "Study Hours",
            "Attendance",
            "Mental Health",
            "Sleep",
            "Part-Time Job",
        ],
        "feature_importances": importances,
        "metrics": {
            "r2": round(float(r2), 4),
            "mae": round(float(mae), 2),
            "samples": int(len(df)),
        },
        "trees": [export_tree(est) for est in model.estimators_],
    }

    out_path = root / "public" / "model.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(model_json, separators=(",", ":")), encoding="utf-8")
    print(f"Exported {out_path} ({out_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
