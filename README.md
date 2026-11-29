# 🎓 Student Performance Predictor

An AI-powered **Student Exam Score Predictor** built with a **Random Forest Regressor** trained on 1,000 student habit records, converted from Streamlit into a fast, zero-build **Cloudflare Pages** web application with a **Cloudflare Pages Function** API.

- 🌐 **Live Demo:** https://student-performance-predictor.pages.dev/
- 📦 **GitHub Repository:** https://github.com/ahadahmed123456789/student-performance-predictor

---

## ✨ Features

- **Real-Time Profile Radar Chart:** Visualizes Study Hours, Attendance, Mental Health, and Sleep dynamically as you adjust sliders.
- **Random Forest Prediction:** Runs exact decision-tree ensemble inference (`40` trees, `max_depth=7`) directly in the browser via `public/model.json` (and via `/api/predict` on Cloudflare Pages Functions).
- **Grade & Benchmark Metrics:** Displays predicted exam score (`0–100`), letter grade (`A+` to `D`), and comparison against the `60` baseline.
- **Personalized Insights & Recommendations:** Actionable feedback based on your study, sleep, attendance, mental health, and part-time job status.
- **Feature Importance Chart:** Shows how each habit contributes to the model's prediction.
- **CSV Report Export:** Download a formatted report (`performance_report_YYYYMMDD.csv`) with one click.

---

## 🧠 Model Performance

Trained on `data/student_habits_performance.csv` (1,000 student records, 80/20 train/test split):

| Metric | Value |
| --- | --- |
| **Algorithm** | `RandomForestRegressor` (scikit-learn) |
| **R² Score** | `0.7698` |
| **Mean Absolute Error (MAE)** | `6.21` |
| **Features Used** | Study Hours, Attendance %, Mental Health (1–10), Sleep Hours, Part-Time Job |

---

## 📁 Project Structure

```text
├── public/                     # Cloudflare Pages static output directory
│   ├── index.html              # Main web app UI
│   ├── styles.css              # Responsive styling
│   ├── app.js                  # Client-side Random Forest inference, Chart.js & CSV export
│   └── model.json              # Exported scikit-learn Random Forest trees & metrics
├── functions/
│   └── api/
│       └── predict.js          # Cloudflare Pages Function (POST /api/predict)
├── data/
│   └── student_habits_performance.csv  # 1,000-row training dataset
├── original_streamlit/
│   ├── app.py                  # Original Streamlit app
│   └── best_model.pkl          # Saved scikit-learn model
├── train_and_export.py         # Trains Random Forest and exports model.json & best_model.pkl
├── requirements.txt            # Python dependencies for training & original Streamlit app
├── wrangler.toml               # Cloudflare Pages configuration
└── README.md
```

---

## 🚀 Local Development & Retraining

### 1. Retrain the Model (Python)

```bash
pip install -r requirements.txt
python train_and_export.py
```

This updates both `original_streamlit/best_model.pkl` and `public/model.json`.

### 2. Preview Locally

Serve the `public/` directory with any static server:

```bash
python -m http.server 8080 --directory public
```

Then open http://localhost:8080.

### 3. Deploy to Cloudflare Pages

- **Cloudflare Dashboard (Git Integration or Direct Upload):**
  - Build command: *(leave empty)*
  - Build output directory: `public`
- **Wrangler CLI:**
  ```bash
  npx wrangler pages deploy public --project-name student-performance-predictor
  ```

---

## 🔌 API Endpoint (Cloudflare Pages Function)

`POST /api/predict`

**Request Body:**
```json
{
  "study_hours": 4.5,
  "attendance": 88,
  "mental_health": 7,
  "sleep_hours": 7.5,
  "part_time_job": "No"
}
```

**Response:**
```json
{
  "predicted_score": 81.42
}
```
