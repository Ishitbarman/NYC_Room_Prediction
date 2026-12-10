# 🗽 NYC Room Type Prediction

Predicts whether a New York City Airbnb listing is an **entire home/apartment, a private room or a shared room** from its location, price, reviews and availability. A tuned **Random Forest** pipeline is served by **FastAPI**, with an HTML/CSS/JS frontend.

## Features

- Web form for listing details, showing the predicted room type and the probability of each class
- FastAPI `/predict` endpoint with **Pydantic validation** (valid coordinates, positive price, 0–365 days of availability, ...)
- One scikit-learn pipeline that handles both preprocessing and prediction
- Frontend and API are served from the same app, so it deploys as a single service

## Dataset

[New York City Airbnb Open Data (2019)](https://www.kaggle.com/datasets/dgomonov/new-york-city-airbnb-open-data) from Kaggle.

**Features used:** latitude, longitude, price, minimum nights, number of reviews, reviews per month, host listing count, availability (days per year), neighbourhood group (borough) and neighbourhood.
**Target:** `room_type`

## Modelling

Four classifiers were compared with 3-fold cross-validation:

| Model | CV Accuracy | CV Macro-F1 |
|---|---|---|
| Logistic Regression (balanced) | 0.659 | 0.522 |
| Decision Tree | 0.782 | 0.647 |
| **Random Forest** | **0.851** | **0.715** |
| Gradient Boosting | 0.850 | 0.705 |

The Random Forest was then tuned with `RandomizedSearchCV` (best: 200 trees, `min_samples_split=10`).

**Final test-set performance:** accuracy **85.6%**, macro-F1 **0.740**.

## API

`POST /predict`

```json
{
  "latitude": 40.7128,
  "longitude": -73.9352,
  "price": 150,
  "minimum_nights": 2,
  "number_of_reviews": 45,
  "reviews_per_month": 1.2,
  "calculated_host_listings_count": 1,
  "availability_365": 200,
  "neighbourhood_group": "Brooklyn",
  "neighbourhood": "Williamsburg"
}
```

Example response:

```json
{
  "Predicted_room_type": "Entire home/apt",
  "Probability": [0.82, 0.16, 0.02]
}
```

## Tech Stack

Python 3.12 · FastAPI · Pydantic · scikit-learn · pandas · joblib · HTML / CSS / JavaScript

## Project Structure

```
├── main.py                   # FastAPI app (API plus static frontend)
├── index.html, style.css, app.js   # Frontend
├── NYC_room.ipynb            # EDA, model comparison, tuning
├── Model_Pipeline.pkl        # Trained pipeline
├── the_build_line_guide.html # Guide: from data to deployed app
├── requirements.txt
└── runtime.txt
```

## Run It Locally

```bash
git clone https://github.com/Ishitbarman/NYC_Room_Prediction.git
cd NYC_Room_Prediction
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Open http://localhost:8000 for the app, or http://localhost:8000/docs for the interactive API docs.
