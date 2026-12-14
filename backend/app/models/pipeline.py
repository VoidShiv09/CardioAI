"""
CardioAI — Core Pipeline & Classifier classes for model serialization and inference.
"""

from __future__ import annotations
import numpy as np

class CardioLogisticRegression:
    """
    Logistic Regression model trained with L-BFGS-B constrained optimization.

    Supports per-feature sign constraints so that clinically-expected directional
    relationships are preserved (e.g. elevated blood pressure must increase risk,
    elevated glucose must increase risk).  Constraints are applied as non-negativity
    bounds on individual weights via scipy.optimize.minimize with the L-BFGS-B solver.

    Parameters
    ----------
    reg : float
        L2 regularization strength (lambda).  Higher values = simpler model.
    non_negative_idx : list[int] | None
        Feature indices whose coefficients must be >= min_weight_floor.
        All other features are unconstrained.
    min_weight_floor : float
        Minimum value enforced on constrained weights (default 0.0).
    """

    def __init__(
        self,
        reg: float = 0.1,
        non_negative_idx: list | None = None,
        min_weight_floor: float = 0.0,
        # Legacy params accepted but ignored — kept for joblib backward-compat
        lr: float = 0.05,
        epochs: int = 3000,
    ):
        self.reg = reg
        self.non_negative_idx = non_negative_idx or []
        self.min_weight_floor = min_weight_floor
        # Legacy attributes (not used in new training, kept for API compat)
        self.lr = lr
        self.epochs = epochs
        self.coef_ = None
        self.intercept_ = None

    def _sigmoid(self, z):
        return 1.0 / (1.0 + np.exp(-np.clip(z, -250, 250)))

    def _loss_grad(self, params, X, y):
        n = len(y)
        w, b = params[:-1], params[-1]
        z = np.dot(X, w) + b
        p = self._sigmoid(z)
        diff = p - y
        loss = -np.mean(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12))
        loss += 0.5 * self.reg * np.dot(w, w)
        grad_w = np.dot(X.T, diff) / n + self.reg * w
        grad_b = np.mean(diff)
        return loss, np.append(grad_w, grad_b)

    def fit(self, X, y):
        from scipy.optimize import minimize

        n_features = X.shape[1]
        init = np.zeros(n_features + 1)

        # Build per-parameter bounds:  (None, None) = unconstrained
        bounds = [(None, None)] * (n_features + 1)
        for idx in self.non_negative_idx:
            bounds[idx] = (self.min_weight_floor, None)
        # bias is always unconstrained
        bounds[-1] = (None, None)

        result = minimize(
            self._loss_grad,
            init,
            args=(X, y),
            jac=True,
            method="L-BFGS-B",
            bounds=bounds,
            options={"maxiter": 5000, "ftol": 1e-12, "gtol": 1e-8},
        )
        self.coef_ = np.array([result.x[:-1]])
        self.intercept_ = np.array([result.x[-1]])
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

