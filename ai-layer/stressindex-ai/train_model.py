import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
import joblib

# Load dataset
data = pd.read_csv("stress_data.csv")

# Feature columns
X = data[
    [
        "total_complaints",
        "avg_severity",
        "high_severity_count",
        "pending_count",
        "resolved_count",
        "recent_count"
    ]
]

# Target column
y = data["stress_level"]

# Encode target labels: Low/Medium/High -> numbers
encoder = LabelEncoder()
y_encoded = encoder.fit_transform(y)

# Split train and test data
X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42
)

# Create model
model = RandomForestClassifier(n_estimators=100, random_state=42)

# Train model
model.fit(X_train, y_train)

# Test model
y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)
print("Model Accuracy:", accuracy)
print("\nClassification Report:\n")
print(classification_report(y_test, y_pred))

# Save trained model and label encoder
joblib.dump(model, "stress_model.pkl")
joblib.dump(encoder, "label_encoder.pkl")

print("\nModel and label encoder saved successfully.")