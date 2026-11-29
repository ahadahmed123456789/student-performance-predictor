# 🎓 Student Performance Predictor (Cloudflare Pages)

An AI-powered **Student Exam Score Predictor** converted from Streamlit to a zero-build static web app + Cloudflare Pages Function so it runs natively on **Cloudflare Pages**.

## Project Structure

- `public/` — Cloudflare Pages static root (`index.html`, `styles.css`, `app.js`, `model.json`)
- `functions/api/predict.js` — Cloudflare Pages Function (`POST /api/predict`)
- `data/student_habits_performance.csv` — 1,000-row student habits dataset
- `train_and_export.py` — Trains the `RandomForestRegressor` and exports `public/model.json` & `original_streamlit/best_model.pkl`
- `original_streamlit/app.py` — Original Streamlit app for reference

## Retraining the Model

```bash
python train_and_export.py
```

## Deploying to Cloudflare Pages

- **Build command:** *(leave empty)*
- **Build output directory:** `public`
