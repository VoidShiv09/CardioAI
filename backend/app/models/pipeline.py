"""
CardioAI — Core Pipeline & Classifier classes for model serialization and inference.
"""

from __future__ import annotations
import numpy as np

class CardioLogisticRegression:
    """Logistic Regression model trained with regularized gradient descent."""
    def __init__(self, lr: float = 0.05, reg: float = 0.01, epochs: int = 3000):
        self.lr = lr
        self.reg = reg
        self.epochs = epochs
        self.coef_ = None
        self.intercept_ = None

    def _sigmoid(self, z):
        return 1.0 / (1.0 + np.exp(-np.clip(z, -250, 250)))

    def fit(self, X, y):
        n_samples, n_features = X.shape
        w = np.zeros(n_features)
        b = 0.0

        for _ in range(self.epochs):
            z = np.dot(X, w) + b
            p = self._sigmoid(z)
            dw = (1.0 / n_samples) * np.dot(X.T, (p - y)) + (self.reg / n_samples) * w
            db = (1.0 / n_samples) * np.sum(p - y)
            w -= self.lr * dw
            b -= self.lr * db

        self.coef_ = np.array([w])
        self.intercept_ = np.array([b])
        return self

    def predict_proba(self, X):
        z = np.dot(X, self.coef_[0]) + self.intercept_[0]
        p1 = self._sigmoid(z)
        p0 = 1.0 - p1
        return np.column_stack([p0, p1])

    def predict(self, X):
        probs = self.predict_proba(X)[:, 1]
        return (probs >= 0.5).astype(int)


class CardioScaler:
    """StandardScaler for continuous feature scaling."""
    def __init__(self, continuous_idx):
        self.continuous_idx = continuous_idx
        self.mean_ = None
        self.scale_ = None

    def fit(self, X):
        cont_X = X[:, self.continuous_idx]
        self.mean_ = np.mean(cont_X, axis=0)
        self.scale_ = np.std(cont_X, axis=0)
        self.scale_[self.scale_ == 0] = 1.0
        return self

    def transform(self, X):
        X_out = np.array(X, dtype=float, copy=True)
        cont_X = X_out[:, self.continuous_idx]
        X_out[:, self.continuous_idx] = (cont_X - self.mean_) / self.scale_
        return X_out


class CardioPipeline:
    """Full inference pipeline containing preprocessor and classifier."""
    def __init__(self, scaler: CardioScaler, classifier: CardioLogisticRegression):
        self.scaler = scaler
        self.classifier = classifier
        self.named_steps = {
            "preprocessor": scaler,
            "classifier": classifier
        }

    def predict(self, X):
        if hasattr(X, "values"):
            X = X.values
        X_scaled = self.scaler.transform(np.asarray(X, dtype=float))
        return self.classifier.predict(X_scaled)

    def predict_proba(self, X):
        if hasattr(X, "values"):
            X = X.values
        X_scaled = self.scaler.transform(np.asarray(X, dtype=float))
        return self.classifier.predict_proba(X_scaled)

