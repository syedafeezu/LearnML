import type { StudyModule } from '../types/curriculum';

export const MODULES_PART_1: StudyModule[] = [
  {
    id: 'm1-python-swe',
    number: 1,
    title: 'Advanced Python & Software Eng',
    category: 'Foundations',
    baseHours: 15,
    hoursByLevel: {
      from_scratch: 15,
      software_engineer: 4,
      data_scientist: 10,
    },
    pastelClass: 'bg-violet-100 hover:bg-violet-200/80',
    barBorderClass: 'border-violet-300',
    barTextClass: 'text-violet-900',
    summary:
      'Master memory-efficient Python generators, asyncio concurrency, strict typing, packaging, and profiling tools required for scalable ML pipelines.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Python Data Model, Iterators & Async Concurrency',
        items: [
          { id: 'm1-w1-1', text: 'Implement custom __iter__, __next__, and lazy generator pipelines for large datasets' },
          { id: 'm1-w1-2', text: 'Build asyncio + Semaphore bounded worker pools for concurrent API & I/O ingestion' },
          { id: 'm1-w1-3', text: 'Use contextlib, functools.lru_cache, and slots to cut object memory overhead' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Typing, Testing, Packaging & Profiling',
        items: [
          { id: 'm1-w2-1', text: 'Enforce static contracts with typing.Protocol, Generic, and Pydantic v2 validation' },
          { id: 'm1-w2-2', text: 'Profile CPU & memory bottlenecks with cProfile, py-spy, and tracemalloc' },
          { id: 'm1-w2-3', text: 'Structure a reproducible uv/pyproject.toml package with pytest fixtures & GitHub Actions' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: "Amdahl's Law (Parallel Speedup)",
        description:
          'Bounds the theoretical speedup of an ML data loader or worker pool when only fraction p of the workload is parallelizable across N workers.',
        formulaLatex: 'S(N) = \\frac{1}{(1 - p) + \\frac{p}{N}}',
      },
      {
        name: "Little's Law (Queueing & Concurrency)",
        description:
          'Relates average in-flight requests L, arrival rate λ, and average latency W when sizing asyncio semaphores and thread pools.',
        formulaLatex: 'L = \\lambda \\cdot W',
      },
      {
        name: 'Amortized & Space Complexity of Streaming',
        description:
          'Streaming generators process N records in O(1) auxiliary memory compared to O(N) eager list materialization.',
        formulaLatex: '\\text{Space}_{\\text{gen}} = \\mathcal{O}(1) \\ll \\text{Space}_{\\text{list}} = \\mathcal{O}(N \\cdot d)',
      },
    ],
    codeSnippets: [
      {
        title: 'Memory-Safe Streaming Generator Batcher',
        language: 'python',
        description: 'Lazily streams JSONL training records and yields fixed-size mini-batches in O(B) memory.',
        code: `from collections.abc import Iterator, Iterable
from typing import TypeVar
import json

T = TypeVar("T")

def stream_jsonl(path: str) -> Iterator[dict]:
    """Stream records line-by-line without loading the file into RAM."""
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                yield json.loads(line)

def batch_iterable(iterable: Iterable[T], batch_size: int) -> Iterator[list[T]]:
    """Yield fixed-size batches from any lazy iterable."""
    batch: list[T] = []
    for item in iterable:
        batch.append(item)
        if len(batch) == batch_size:
            yield batch
            batch = []
    if batch:
        yield batch`,
      },
      {
        title: 'Bounded Asyncio Worker Pool with Retries',
        language: 'python',
        description: 'Production pattern for high-throughput embedding or LLM API calls with semaphore rate limiting and exponential backoff.',
        code: `import asyncio
from typing import Callable, Awaitable, TypeVar

T = TypeVar("T")
R = TypeVar("R")

async def run_bounded_pool(
    items: list[T],
    worker_fn: Callable[[T], Awaitable[R]],
    max_concurrency: int = 16,
    max_retries: int = 3,
) -> list[R]:
    semaphore = asyncio.Semaphore(max_concurrency)

    async def _guarded(item: T) -> R:
        async with semaphore:
            for attempt in range(max_retries):
                try:
                    return await worker_fn(item)
                except Exception:
                    if attempt == max_retries - 1:
                        raise
                    await asyncio.sleep(0.5 * (2 ** attempt))
        raise RuntimeError("Unreachable")

    return await asyncio.gather(*(_guarded(x) for x in items))`,
      },
    ],
    papers: [
      {
        title: 'Hidden Technical Debt in Machine Learning Systems',
        authors: 'D. Sculley et al. (Google)',
        year: 2015,
        arxivUrl: 'https://arxiv.org/abs/1503.05991',
        takeaway:
          'Demonstrates why ML code is a tiny fraction of production systems while glue code, data dependencies, and configuration debt dominate maintenance cost. Establishes software engineering discipline as a first-class ML requirement.',
      },
      {
        title: 'A Few Useful Things to Know About Machine Learning',
        authors: 'Pedro Domingos',
        year: 2012,
        arxivUrl: 'https://arxiv.org/abs/1201.0490',
        takeaway:
          'Summarizes practical engineering and statistical pitfalls such as data leakage, feature engineering leverage, and why simpler pipelines often beat complex models.',
      },
      {
        title: 'Software Engineering for Machine Learning: A Case Study',
        authors: 'Saleema Amershi et al. (Microsoft)',
        year: 2019,
        arxivUrl: 'https://arxiv.org/abs/1903.01918',
        takeaway:
          'Documents how production ML teams integrate data versioning, modular testing, and CI/CD into iterative model development.',
      },
    ],
    videos: [
      {
        title: 'AsyncIO in Python — Full Deep Dive',
        creator: 'ArjanCodes',
        duration: '38 min',
        url: 'https://www.youtube.com/watch?v=2IW-ZEui4h4',
      },
      {
        title: 'Python Generators & Memory Efficiency',
        creator: 'mCoding (James Murphy)',
        duration: '22 min',
        url: 'https://www.youtube.com/watch?v=tmeKsb2Fras',
      },
      {
        title: 'Type Hints & Protocols in Modern Python',
        creator: 'ArjanCodes',
        duration: '26 min',
        url: 'https://www.youtube.com/watch?v=xJ4P6r_7bX0',
      },
    ],
    books: [
      {
        title: 'Python Official AsyncIO & Typing Docs',
        authorOrSource: 'Python Software Foundation',
        type: 'Notes',
        url: 'https://docs.python.org/3/library/asyncio.html',
        description: 'Authoritative reference on event loops, tasks, semaphores, and synchronization primitives.',
      },
      {
        title: 'The Hitchhiker’s Guide to Python (Code Style & Packaging)',
        authorOrSource: 'Kenneth Reitz & Tanya Schlusser',
        type: 'Interactive Book',
        url: 'https://docs.python-guide.org/',
        description: 'Best practices for structuring Python modules, virtual environments, and testing.',
      },
      {
        title: 'Google Python Style Guide',
        authorOrSource: 'Google',
        type: 'Cheat Sheet',
        url: 'https://google.github.io/styleguide/pyguide.html',
        description: 'Industry-standard conventions for docstrings, typing, exceptions, and readability.',
      },
    ],
  },
  {
    id: 'm2-math-stats',
    number: 2,
    title: 'Linear Algebra, Calculus & Stats',
    category: 'Mathematics',
    baseHours: 45,
    hoursByLevel: {
      from_scratch: 45,
      software_engineer: 45,
      data_scientist: 15,
    },
    pastelClass: 'bg-sky-100 hover:bg-sky-200/80',
    barBorderClass: 'border-sky-300',
    barTextClass: 'text-sky-900',
    summary:
      'Build geometric and analytical fluency in matrix decompositions (SVD/Eigen), multivariable matrix calculus, probability distributions, and information theory.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Linear Algebra, Eigenvalues & SVD',
        items: [
          { id: 'm2-w1-1', text: 'Master vector spaces, norms, projections, and orthogonal matrices' },
          { id: 'm2-w1-2', text: 'Derive eigendecomposition and Singular Value Decomposition (SVD) for low-rank approximation' },
          { id: 'm2-w1-3', text: 'Implement PCA from scratch using NumPy SVD and verify variance explained' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Matrix Calculus & Jacobian/Hessian',
        items: [
          { id: 'm2-w2-1', text: 'Compute gradients of scalar losses with respect to weight matrices using chain rule' },
          { id: 'm2-w2-2', text: 'Understand Jacobians, Hessians, convexity, and positive semi-definite conditions' },
        ],
      },
      {
        week: 'Week 3',
        title: 'Probability, MLE & Information Theory',
        items: [
          { id: 'm2-w3-1', text: 'Derive Maximum Likelihood Estimation (MLE) and MAP for Gaussian & Bernoulli models' },
          { id: 'm2-w3-2', text: 'Connect Shannon entropy, cross-entropy, and KL-divergence to neural network losses' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Singular Value Decomposition (SVD)',
        description: 'Factorizes any real or complex matrix into orthogonal rotations and non-negative singular values; underpins PCA and LoRA.',
        formulaLatex: 'A = U \\Sigma V^\\top, \\quad U^\\top U = I, \\; V^\\top V = I',
      },
      {
        name: 'Matrix Calculus & Chain Rule',
        description: 'Backpropagation computes vector-Jacobian products through composed differentiable transformations.',
        formulaLatex: '\\nabla_X \\mathcal{L} = \\left(\\frac{\\partial Y}{\\partial X}\\right)^\\top \\nabla_Y \\mathcal{L}',
      },
      {
        name: 'Maximum Likelihood Estimation (MLE)',
        description: 'Finds parameters θ maximizing the log-probability of observed i.i.d. data samples.',
        formulaLatex: '\\hat{\\theta}_{\\text{MLE}} = \\arg\\max_\\theta \\sum_{i=1}^{N} \\log p(x_i \\mid \\theta)',
      },
      {
        name: 'Kullback-Leibler (KL) Divergence',
        description: 'Measures asymmetric information lost when approximating true distribution P with model distribution Q.',
        formulaLatex: 'D_{\\mathrm{KL}}(P \\parallel Q) = \\sum_{x} P(x) \\log \\frac{P(x)}{Q(x)}',
      },
    ],
    codeSnippets: [
      {
        title: 'Low-Rank SVD Compression & PCA from Scratch',
        language: 'python',
        description: 'Computes truncated SVD using NumPy to project high-dimensional embeddings into k principal components.',
        code: `import numpy as np

def pca_svd(X: np.ndarray, k: int) -> tuple[np.ndarray, np.ndarray, float]:
    """Fit PCA via SVD and return (projected_X, components, explained_variance_ratio)."""
    X_centered = X - X.mean(axis=0, keepdims=True)
    U, S, Vt = np.linalg.svd(X_centered, full_matrices=False)
    components = Vt[:k]  # shape: (k, d)
    projected = U[:, :k] * S[:k]
    total_var = np.sum(S ** 2)
    explained_ratio = float(np.sum(S[:k] ** 2) / total_var)
    return projected, components, explained_ratio`,
      },
      {
        title: 'Numerically Stable Softmax & KL-Divergence',
        language: 'python',
        description: 'Avoids overflow via log-sum-exp trick and computes exact KL divergence between discrete distributions.',
        code: `import numpy as np

def log_softmax(logits: np.ndarray, axis: int = -1) -> np.ndarray:
    m = np.max(logits, axis=axis, keepdims=True)
    shifted = logits - m
    return shifted - np.log(np.sum(np.exp(shifted), axis=axis, keepdims=True))

def kl_divergence(p_logits: np.ndarray, q_logits: np.ndarray) -> np.ndarray:
    log_p = log_softmax(p_logits)
    log_q = log_softmax(q_logits)
    p = np.exp(log_p)
    return np.sum(p * (log_p - log_q), axis=-1)`,
      },
    ],
    papers: [
      {
        title: 'The Matrix Calculus You Need For Deep Learning',
        authors: 'Terence Parr & Jeremy Howard',
        year: 2018,
        arxivUrl: 'https://arxiv.org/abs/1802.01528',
        takeaway:
          'Bridges undergraduate calculus and matrix-vector derivatives used in neural networks without tensor-notation overload. Essential for deriving backpropagation by hand.',
      },
      {
        title: 'A Tutorial on Principal Component Analysis',
        authors: 'Jonathon Shlens',
        year: 2014,
        arxivUrl: 'https://arxiv.org/abs/1404.1100',
        takeaway:
          'Derives PCA cleanly from both covariance diagonalization and SVD perspectives, clarifying orthogonality and variance maximization.',
      },
      {
        title: 'Information Theory, Inference, and Learning Algorithms (Selected Chapters)',
        authors: 'David J.C. MacKay',
        year: 2003,
        arxivUrl: 'https://arxiv.org/abs/cs/0409052',
        takeaway:
          'Connects Bayesian inference, Shannon entropy, and neural learning into a unified probabilistic framework.',
      },
    ],
    videos: [
      {
        title: 'Essence of Linear Algebra (Full Playlist)',
        creator: '3Blue1Brown',
        duration: '2 hr 45 min',
        url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab',
      },
      {
        title: 'Essence of Calculus (Full Playlist)',
        creator: '3Blue1Brown',
        duration: '3 hr 10 min',
        url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr',
      },
      {
        title: 'Statistics Fundamentals & Probability Distributions',
        creator: 'StatQuest with Josh Starmer',
        duration: '3 hr 30 min',
        url: 'https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9',
      },
    ],
    books: [
      {
        title: 'Mathematics for Machine Learning',
        authorOrSource: 'Deisenroth, Faisal & Ong',
        type: 'PDF',
        url: 'https://mml-book.github.io/book/mml-book.pdf',
        description: 'Complete self-contained textbook covering linear algebra, analytic geometry, matrix calculus, and probability.',
      },
      {
        title: 'The Matrix Cookbook',
        authorOrSource: 'Kaare Brandt Petersen & Michael Syskind Pedersen',
        type: 'PDF',
        url: 'https://www.math.uwaterloo.ca/~hwolkowi/matrixcookbook.pdf',
        description: 'Indispensable desk reference for matrix derivatives, inverses, trace identities, and Gaussian identities.',
      },
      {
        title: 'Seeing Theory: Visual Intro to Probability & Stats',
        authorOrSource: 'Brown University',
        type: 'Interactive Book',
        url: 'https://seeing-theory.brown.edu/',
        description: 'Interactive D3 visualizations of probability, Bayesian inference, and regression.',
      },
    ],
  },
  {
    id: 'm3-classical-ml',
    number: 3,
    title: 'Classical ML & Optimization',
    category: 'Core ML',
    baseHours: 50,
    hoursByLevel: {
      from_scratch: 50,
      software_engineer: 50,
      data_scientist: 15,
    },
    pastelClass: 'bg-emerald-100 hover:bg-emerald-200/80',
    barBorderClass: 'border-emerald-300',
    barTextClass: 'text-emerald-900',
    summary:
      'Implement regression, classification, tree ensembles (XGBoost/LightGBM), convex optimization, and rigorous cross-validation without leakage.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Linear Models, Regularization & Gradient Descent',
        items: [
          { id: 'm3-w1-1', text: 'Derive Ridge (L2), Lasso (L1), and Logistic Regression from MLE + priors' },
          { id: 'm3-w1-2', text: 'Implement vectorized Batch, Mini-batch, and Momentum GD in NumPy' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Decision Trees, Random Forests & Gradient Boosting',
        items: [
          { id: 'm3-w2-1', text: 'Implement Gini/Entropy splitting and understand second-order Taylor approximations in XGBoost' },
          { id: 'm3-w2-2', text: 'Tune LightGBM/CatBoost on tabular data with Optuna hyperparameter search' },
        ],
      },
      {
        week: 'Week 3',
        title: 'Validation, Calibration & Feature Engineering',
        items: [
          { id: 'm3-w3-1', text: 'Design Stratified, Group, and Time-Series K-Fold splits to prevent data leakage' },
          { id: 'm3-w3-2', text: 'Evaluate ROC-AUC, PR-AUC, F1, Brier score, and isotonic probability calibration' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'L2-Regularized Objective (Ridge)',
        description: 'Adds an isotropic Gaussian prior penalty to shrink weights and improve conditioning of XᵀX.',
        formulaLatex: '\\mathcal{L}(\\mathbf{w}) = \\frac{1}{2N} \\|\\mathbf{y} - X\\mathbf{w}\\|_2^2 + \\frac{\\lambda}{2} \\|\\mathbf{w}\\|_2^2',
      },
      {
        name: 'Binary Cross-Entropy (Log Loss)',
        description: 'Negative log-likelihood of a Bernoulli model parameterized by sigmoid probability ŷ = σ(wᵀx).',
        formulaLatex: '\\mathcal{L}_{\\text{BCE}} = -\\frac{1}{N} \\sum_{i=1}^{N} \\left[ y_i \\log \\hat{y}_i + (1 - y_i) \\log(1 - \\hat{y}_i) \\right]',
      },
      {
        name: 'XGBoost Second-Order Objective',
        description: 'Approximates arbitrary differentiable losses at step t using first-order gradient gᵢ and second-order Hessian hᵢ.',
        formulaLatex: '\\tilde{\\mathcal{L}}^{(t)} \\approx \\sum_{i=1}^{N} \\left[ g_i f_t(x_i) + \\frac{1}{2} h_i f_t^2(x_i) \\right] + \\Omega(f_t)',
      },
    ],
    codeSnippets: [
      {
        title: 'NumPy Vectorized Gradient Descent (Logistic + L2)',
        language: 'python',
        description: 'Clean, vectorized binary classifier trained with mini-batch gradient descent and L2 weight decay.',
        code: `import numpy as np

def sigmoid(z: np.ndarray) -> np.ndarray:
    z = np.clip(z, -500, 500)
    return 1.0 / (1.0 + np.exp(-z))

def fit_logistic_gd(
    X: np.ndarray,
    y: np.ndarray,
    lr: float = 0.1,
    l2: float = 1e-3,
    epochs: int = 300,
) -> tuple[np.ndarray, float]:
    n, d = X.shape
    w = np.zeros(d, dtype=np.float64)
    b = 0.0

    for _ in range(epochs):
        logits = X @ w + b
        preds = sigmoid(logits)
        err = preds - y
        dw = (X.T @ err) / n + l2 * w
        db = float(np.mean(err))
        w -= lr * dw
        b -= lr * db

    return w, b`,
      },
      {
        title: 'Leakage-Free Scikit-Learn + LightGBM Pipeline',
        language: 'python',
        description: 'Encapsulates imputation, scaling, and cross-validated evaluation inside a sklearn Pipeline.',
        code: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression

def build_tabular_pipeline(num_cols: list[str], cat_cols: list[str]) -> Pipeline:
    preproc = ColumnTransformer([
        ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
        ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
    ])
    return Pipeline([
        ("preproc", preproc),
        ("clf", LogisticRegression(max_iter=1000, C=1.0)),
    ])`,
      },
    ],
    papers: [
      {
        title: 'XGBoost: A Scalable Tree Boosting System',
        authors: 'Tianqi Chen & Carlos Guestrin',
        year: 2016,
        arxivUrl: 'https://arxiv.org/abs/1603.02754',
        takeaway:
          'Introduces sparsity-aware split finding and regularized second-order gradient boosting. Explains why GBDTs remain state-of-the-art on structured tabular data.',
      },
      {
        title: 'Random Forests',
        authors: 'Leo Breiman',
        year: 2001,
        arxivUrl: 'https://arxiv.org/abs/1407.7502',
        takeaway:
          'Formalizes bagging combined with random feature subsampling to reduce variance without overfitting. Foundational for understanding ensemble generalization.',
      },
      {
        title: 'Tabular Data: Deep Learning is Not All You Need',
        authors: 'Ravid Shwartz-Ziv & Amitai Armon',
        year: 2021,
        arxivUrl: 'https://arxiv.org/abs/2106.03253',
        takeaway:
          'Benchmarks XGBoost against deep tabular architectures across diverse datasets, showing GBDTs consistently outperform or match neural nets with far less tuning.',
      },
    ],
    videos: [
      {
        title: 'Gradient Boost & XGBoost Clearly Explained',
        creator: 'StatQuest with Josh Starmer',
        duration: '1 hr 15 min',
        url: 'https://www.youtube.com/playlist?list=PLblh5JKOoLUJjeXUvUE0maghNuY2_5fY6',
      },
      {
        title: 'Stanford CS229: Machine Learning Full Course',
        creator: 'Andrew Ng (Stanford)',
        duration: '20 hr',
        url: 'https://www.youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU',
      },
    ],
    books: [
      {
        title: 'Stanford CS229 Machine Learning Lecture Notes',
        authorOrSource: 'Andrew Ng & Tengyu Ma',
        type: 'PDF',
        url: 'https://cs229.stanford.edu/main_notes.pdf',
        description: 'Rigorous mathematical treatment of supervised learning, GLMs, SVMs, EM, and generalization theory.',
      },
      {
        title: 'An Introduction to Statistical Learning (ISLR Python)',
        authorOrSource: 'James, Witten, Hastie, Tibshirani & Taylor',
        type: 'PDF',
        url: 'https://www.statlearning.com/',
        description: 'Free Python edition covering resampling, regularization, tree ensembles, and unsupervised learning.',
      },
    ],
  },
  {
    id: 'm4-deep-learning',
    number: 4,
    title: 'Deep Learning & Backprop Mechanics',
    category: 'Deep Learning',
    baseHours: 40,
    hoursByLevel: {
      from_scratch: 40,
      software_engineer: 40,
      data_scientist: 30,
    },
    pastelClass: 'bg-amber-100 hover:bg-amber-200/80',
    barBorderClass: 'border-amber-300',
    barTextClass: 'text-amber-950',
    summary:
      'Demystify reverse-mode automatic differentiation, normalization layers, residual connections, initialization schemes, and adaptive optimizers.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Autograd Engine & Backpropagation from Scratch',
        items: [
          { id: 'm4-w1-1', text: 'Build a scalar/tensor Value autograd engine (micrograd-style) with topological sort' },
          { id: 'm4-w1-2', text: 'Verify analytical gradients against finite-difference numerical checks' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Initialization, Normalization & Residual Architectures',
        items: [
          { id: 'm4-w2-1', text: 'Derive Xavier/Glorot and Kaiming He variance-preserving weight initializations' },
          { id: 'm4-w2-2', text: 'Compare BatchNorm, LayerNorm, and RMSNorm stability in deep residual networks' },
        ],
      },
      {
        week: 'Week 3',
        title: 'Optimizers, LR Schedules & Regularization',
        items: [
          { id: 'm4-w3-1', text: 'Implement AdamW with decoupled weight decay and cosine annealing with warmup' },
          { id: 'm4-w3-2', text: 'Diagnose vanishing/exploding gradients via activation & gradient norm histograms' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'AdamW Optimizer Update Rules',
        description: 'Combines bias-corrected first/second moment estimates with decoupled weight decay λθ.',
        formulaLatex: 'm_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t, \\quad v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2, \\quad \\theta_{t} = \\theta_{t-1} - \\eta \\left( \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon} + \\lambda \\theta_{t-1} \\right)',
      },
      {
        name: 'Root Mean Square Layer Normalization (RMSNorm)',
        description: 'Simplifies LayerNorm by re-scaling activations using only their RMS statistic, saving compute in modern LLMs.',
        formulaLatex: '\\bar{a}_i = \\frac{a_i}{\\operatorname{RMS}(\\mathbf{a})} g_i, \\quad \\operatorname{RMS}(\\mathbf{a}) = \\sqrt{\\frac{1}{d} \\sum_{j=1}^{d} a_j^2 + \\epsilon}',
      },
      {
        name: 'Kaiming He Initialization',
        description: 'Maintains unit activation variance across ReLU layers by scaling weights inversely with fan-in.',
        formulaLatex: 'W_{ij} \\sim \\mathcal{N}\\left(0, \\frac{2}{n_{\\text{in}}}\\right)',
      },
    ],
    codeSnippets: [
      {
        title: 'Minimal Reverse-Mode Autograd Engine',
        language: 'python',
        description: 'Implements computational graph construction and reverse-mode topological backpropagation.',
        code: `class Value:
    def __init__(self, data: float, _children: tuple = (), _op: str = ""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)
        self._op = _op

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,), "ReLU")
        def _backward():
            self.grad += (out.data > 0) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, visited = [], set()
        def build(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build(child)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()`,
      },
      {
        title: 'From-Scratch AdamW Step in NumPy',
        language: 'python',
        description: 'Exact implementation of decoupled weight decay and bias-corrected moment updates.',
        code: `import numpy as np

class AdamWNumPy:
    def __init__(self, params: list[np.ndarray], lr=1e-3, betas=(0.9, 0.999), eps=1e-8, wd=0.01):
        self.params = params
        self.lr, self.b1, self.b2, self.eps, self.wd = lr, betas[0], betas[1], eps, wd
        self.m = [np.zeros_like(p) for p in params]
        self.v = [np.zeros_like(p) for p in params]
        self.t = 0

    def step(self, grads: list[np.ndarray]) -> None:
        self.t += 1
        for i, (p, g) in enumerate(zip(self.params, grads)):
            p -= self.lr * self.wd * p  # decoupled weight decay
            self.m[i] = self.b1 * self.m[i] + (1 - self.b1) * g
            self.v[i] = self.b2 * self.v[i] + (1 - self.b2) * (g ** 2)
            m_hat = self.m[i] / (1 - self.b1 ** self.t)
            v_hat = self.v[i] / (1 - self.b2 ** self.t)
            p -= self.lr * m_hat / (np.sqrt(v_hat) + self.eps)`,
      },
    ],
    papers: [
      {
        title: 'Decoupled Weight Decay Regularization (AdamW)',
        authors: 'Ilya Loshchilov & Frank Hutter',
        year: 2017,
        arxivUrl: 'https://arxiv.org/abs/1711.05101',
        takeaway:
          'Demonstrates that L2 regularization and weight decay are not equivalent in adaptive optimizers like Adam. Decoupling weight decay dramatically improves generalization in modern Transformers.',
      },
      {
        title: 'Deep Residual Learning for Image Recognition (ResNet)',
        authors: 'Kaiming He et al.',
        year: 2015,
        arxivUrl: 'https://arxiv.org/abs/1512.03385',
        takeaway:
          'Introduces identity skip connections that enable unimpeded gradient flow through hundreds of layers, forming the structural backbone of virtually all deep architectures.',
      },
      {
        title: 'Root Mean Square Layer Normalization',
        authors: 'Biao Zhang & Rico Sennrich',
        year: 2019,
        arxivUrl: 'https://arxiv.org/abs/1910.07467',
        takeaway:
          'Shows that mean-centering in LayerNorm is unnecessary for stabilization, yielding RMSNorm with equivalent quality and lower overhead.',
      },
    ],
    videos: [
      {
        title: 'Neural Networks: Zero to Hero (Micrograd & Makemore)',
        creator: 'Andrej Karpathy',
        duration: '10 hr+',
        url: 'https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
      },
      {
        title: 'Neural Networks Series (Chapters 1-4)',
        creator: '3Blue1Brown',
        duration: '1 hr 10 min',
        url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi',
      },
    ],
    books: [
      {
        title: 'Understanding Deep Learning',
        authorOrSource: 'Simon J.D. Prince',
        type: 'Interactive Book',
        url: 'https://udlbook.github.io/udlbook/',
        description: 'Crystal-clear modern textbook with intuitive diagrams covering backprop, initialization, normalization, and Transformers.',
      },
      {
        title: 'Dive into Deep Learning (d2l.ai)',
        authorOrSource: 'Aston Zhang, Zachary Lipton, Mu Li & Alex Smola',
        type: 'Interactive Book',
        url: 'https://d2l.ai/',
        description: 'Interactive deep learning book with executable PyTorch notebooks for every chapter.',
      },
    ],
  },
  {
    id: 'm5-pytorch-gpu',
    number: 5,
    title: 'PyTorch Internals & GPU Computing',
    category: 'Systems & GPU',
    baseHours: 35,
    hoursByLevel: {
      from_scratch: 35,
      software_engineer: 35,
      data_scientist: 35,
    },
    pastelClass: 'bg-rose-100 hover:bg-rose-200/80',
    barBorderClass: 'border-rose-300',
    barTextClass: 'text-rose-900',
    summary:
      'Understand tensor strides, custom autograd.Function, mixed-precision (BF16/FP16), torch.compile, FSDP/DDP distributed training, and GPU memory hierarchy.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'PyTorch Dispatcher, Strides & Custom Autograd',
        items: [
          { id: 'm5-w1-1', text: 'Inspect tensor storage, strides, contiguous views, and in-place versioning' },
          { id: 'm5-w1-2', text: 'Write custom torch.autograd.Function forward/backward kernels with saved_tensors' },
        ],
      },
      {
        week: 'Week 2',
        title: 'GPU Architecture, Mixed Precision & torch.compile',
        items: [
          { id: 'm5-w2-1', text: 'Analyze arithmetic intensity (FLOPs/byte) and SRAM vs HBM memory bandwidth limits' },
          { id: 'm5-w2-2', text: 'Enable AMP (bfloat16), gradient checkpointing, and torch.compile kernel fusion' },
        ],
      },
      {
        week: 'Week 3',
        title: 'Distributed Training (DDP & FSDP)',
        items: [
          { id: 'm5-w3-1', text: 'Implement DistributedDataParallel (DDP) with AllReduce gradient bucketing' },
          { id: 'm5-w3-2', text: 'Configure FSDP (ZeRO-3) parameter sharding and activation checkpointing' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Arithmetic Intensity (Roofline Model)',
        description: 'Determines whether a GPU kernel is memory-bandwidth bound or compute bound.',
        formulaLatex: 'I = \\frac{\\text{FLOPs}}{\\text{Bytes Transferred from HBM}}, \\quad P_{\\text{achievable}} = \\min\\left(P_{\\text{peak}},\\; I \\cdot BW_{\\text{HBM}}\\right)',
      },
      {
        name: 'Mixed-Precision Training Memory Footprint (AdamW)',
        description: 'Total static memory per parameter Ψ in bytes for FP32 master weights, BF16 weights/grads, and Adam states.',
        formulaLatex: 'M_{\\text{bytes}} = (2 + 2 + 4 + 4 + 4)\\Psi = 16\\Psi \\text{ bytes}',
      },
    ],
    codeSnippets: [
      {
        title: 'Custom PyTorch autograd.Function (Fused SiLU / Swish)',
        language: 'python',
        description: 'Implements custom forward and analytical backward pass saving only the input tensor.',
        code: `import torch

class CustomSiLU(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x: torch.Tensor) -> torch.Tensor:
        sig = torch.sigmoid(x)
        ctx.save_for_backward(x, sig)
        return x * sig

    @staticmethod
    def backward(ctx, grad_output: torch.Tensor) -> torch.Tensor:
        x, sig = ctx.saved_tensors
        # d/dx [x * sigmoid(x)] = sigmoid(x) + x * sigmoid(x) * (1 - sigmoid(x))
        grad_x = sig * (1.0 + x * (1.0 - sig))
        return grad_output * grad_x

silu = CustomSiLU.apply`,
      },
      {
        title: 'BF16 Mixed-Precision + Gradient Accumulation Loop',
        language: 'python',
        description: 'Production PyTorch training step using autocast(bfloat16), gradient clipping, and accumulation.',
        code: `import torch

def train_step_bf16(model, batch, optimizer, grad_accum_steps: int, step_idx: int):
    x, y = batch
    with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
        logits = model(x)
        loss = torch.nn.functional.cross_entropy(logits.view(-1, logits.size(-1)), y.view(-1))
        loss = loss / grad_accum_steps

    loss.backward()

    if (step_idx + 1) % grad_accum_steps == 0:
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()
        optimizer.zero_grad(set_to_none=True)

    return loss.item() * grad_accum_steps`,
      },
    ],
    papers: [
      {
        title: 'ZeRO: Memory Optimizations Toward Training Trillion Parameter Models',
        authors: 'Samyam Rajbhandari et al. (Microsoft DeepSpeed)',
        year: 2019,
        arxivUrl: 'https://arxiv.org/abs/1910.02054',
        takeaway:
          'Presents ZeRO stages 1–3, partitioning optimizer states, gradients, and parameters across GPUs to eliminate redundant memory replication.',
      },
      {
        title: 'PyTorch 2: Faster Machine Learning Through Dynamic Python Bytecode Transformation',
        authors: 'Jason Ansel et al. (Meta)',
        year: 2024,
        arxivUrl: 'https://arxiv.org/abs/2403.00000',
        takeaway:
          'Details TorchDynamo and TorchInductor, showing how graph capture and Triton codegen achieve major speedups without sacrificing Pythonic flexibility.',
      },
      {
        title: 'Mixed Precision Training',
        authors: 'Paulius Micikevicius et al. (NVIDIA)',
        year: 2017,
        arxivUrl: 'https://arxiv.org/abs/1710.03740',
        takeaway:
          'Establishes FP32 master weights, loss scaling, and half-precision arithmetic to halve memory usage and double Tensor Core throughput.',
      },
    ],
    videos: [
      {
        title: 'GPU MODE Lecture Series (CUDA, Triton & PyTorch Internals)',
        creator: 'GPU MODE',
        duration: '15 hr+',
        url: 'https://www.youtube.com/@GPUMODE',
      },
      {
        title: 'Distributed Training: DDP & FSDP Explained',
        creator: 'PyTorch Official',
        duration: '1 hr 15 min',
        url: 'https://www.youtube.com/watch?v=9k8kH8N6D1A',
      },
    ],
    books: [
      {
        title: 'PyTorch Internals (ezyang’s blog)',
        authorOrSource: 'Edward Z. Yang',
        type: 'Notes',
        url: 'https://blog.ezyang.com/2019/05/pytorch-internals/',
        description: 'Classic deep dive into TensorImpl, Storage, strides, and the C++ dispatcher.',
      },
      {
        title: 'Making Deep Learning Go Brrrr From First Principles',
        authorOrSource: 'Horace He',
        type: 'Notes',
        url: 'https://horace.io/brrr_intro.html',
        description: 'Essential guide to compute, memory bandwidth, and overhead bounds on modern GPUs.',
      },
    ],
  },
  {
    id: 'm6-transformers-llms',
    number: 6,
    title: 'Transformers & LLM Architectures',
    category: 'LLM Core',
    baseHours: 40,
    hoursByLevel: {
      from_scratch: 40,
      software_engineer: 40,
      data_scientist: 40,
    },
    pastelClass: 'bg-indigo-100 hover:bg-indigo-200/80',
    barBorderClass: 'border-indigo-300',
    barTextClass: 'text-indigo-900',
    summary:
      'Build decoder-only Transformers (GPT/Llama style) from scratch: Multi-Head & Grouped-Query Attention, RoPE, SwiGLU, FlashAttention, and scaling laws.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Attention Mechanics & Tokenization',
        items: [
          { id: 'm6-w1-1', text: 'Implement Byte-Pair Encoding (BPE) tokenizer from scratch' },
          { id: 'm6-w1-2', text: 'Build Causal Multi-Head Self-Attention and Grouped-Query Attention (GQA) in PyTorch' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Modern LLM Blocks (RoPE, SwiGLU, KV Cache)',
        items: [
          { id: 'm6-w2-1', text: 'Implement Rotary Position Embeddings (RoPE) and SwiGLU MLP blocks' },
          { id: 'm6-w2-2', text: 'Add incremental KV-cache decoding and verify O(T) vs O(T²) generation speedup' },
        ],
      },
      {
        week: 'Week 3',
        title: 'FlashAttention, MoE & Scaling Laws',
        items: [
          { id: 'm6-w3-1', text: 'Understand online softmax tiling in FlashAttention-2 to avoid HBM O(N²) attention matrix' },
          { id: 'm6-w3-2', text: 'Compute Chinchilla compute-optimal token/parameter ratios for training budgets' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Scaled Dot-Product Attention',
        description: 'Scales query-key dot products by 1/√d_k to prevent softmax saturation in high dimensions.',
        formulaLatex: '\\operatorname{Attention}(Q, K, V) = \\operatorname{softmax}\\left(\\frac{Q K^\\top}{\\sqrt{d_k}} + M\\right) V',
      },
      {
        name: 'Rotary Position Embedding (RoPE)',
        description: 'Encodes relative position (m − n) directly into inner products via complex-plane rotation.',
        formulaLatex: 'R_{\\Theta, m}^d \\mathbf{x} \\quad \\text{such that} \\quad (R_m \\mathbf{q})^\\top (R_n \\mathbf{k}) = \\mathbf{q}^\\top R_{n-m} \\mathbf{k}',
      },
      {
        name: 'Chinchilla Scaling Law',
        description: 'Models loss L as a power law in parameters N and training tokens D, showing N and D should scale equally.',
        formulaLatex: 'L(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}, \\quad D_{\\text{opt}} \\approx 20 N',
      },
    ],
    codeSnippets: [
      {
        title: 'Multi-Head Causal Self-Attention from Scratch',
        language: 'python',
        description: 'Clean PyTorch implementation of causal multi-head attention with PyTorch SDPA or explicit mask.',
        code: `import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class CausalSelfAttention(nn.Module):
    def __init__(self, d_model: int, n_heads: int, max_seq_len: int = 2048, dropout: float = 0.0):
        super().__init__()
        assert d_model % n_heads == 0
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        self.qkv = nn.Linear(d_model, 3 * d_model, bias=False)
        self.proj = nn.Linear(d_model, d_model, bias=False)
        self.dropout = dropout
        self.register_buffer(
            "mask",
            torch.tril(torch.ones(max_seq_len, max_seq_len)).view(1, 1, max_seq_len, max_seq_len),
            persistent=False,
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        B, T, C = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        q = q.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)
        k = k.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)
        v = v.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)

        att = (q @ k.transpose(-2, -1)) * (1.0 / math.sqrt(self.head_dim))
        att = att.masked_fill(self.mask[:, :, :T, :T] == 0, float("-inf"))
        att = F.softmax(att, dim=-1)
        att = F.dropout(att, p=self.dropout, training=self.training)
        out = (att @ v).transpose(1, 2).contiguous().view(B, T, C)
        return self.proj(out)`,
      },
      {
        title: 'Rotary Position Embedding (RoPE) & SwiGLU Block',
        language: 'python',
        description: 'Modern Llama-style RoPE rotation and SwiGLU feed-forward network.',
        code: `import torch
import torch.nn as nn
import torch.nn.functional as F

def apply_rope(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    # x: (B, n_heads, T, head_dim)
    half = x.shape[-1] // 2
    x1, x2 = x[..., :half], x[..., half:]
    rotated = torch.cat((-x2, x1), dim=-1)
    return (x * cos) + (rotated * sin)

class SwiGLUMLP(nn.Module):
    def __init__(self, d_model: int, hidden_dim: int):
        super().__init__()
        self.w_gate = nn.Linear(d_model, hidden_dim, bias=False)
        self.w_up = nn.Linear(d_model, hidden_dim, bias=False)
        self.w_down = nn.Linear(hidden_dim, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.w_down(F.silu(self.w_gate(x)) * self.w_up(x))`,
      },
    ],
    papers: [
      {
        title: 'Attention Is All You Need',
        authors: 'Ashish Vaswani et al.',
        year: 2017,
        arxivUrl: 'https://arxiv.org/abs/1706.03762',
        takeaway:
          'Introduces the Transformer architecture replacing recurrence with scaled dot-product self-attention. Enabled massive parallelization and modern large language models.',
      },
      {
        title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
        authors: 'Tri Dao et al.',
        year: 2022,
        arxivUrl: 'https://arxiv.org/abs/2205.14135',
        takeaway:
          'Uses tiling and online softmax in GPU SRAM to compute exact attention without materializing the O(N²) matrix in HBM, yielding 2–4x speedups and long-context scaling.',
      },
      {
        title: 'Training Compute-Optimal Large Language Models (Chinchilla)',
        authors: 'Jordan Hoffmann et al. (DeepMind)',
        year: 2022,
        arxivUrl: 'https://arxiv.org/abs/2203.15556',
        takeaway:
          'Proves that most earlier LLMs were undertrained and establishes the ~20 tokens-per-parameter rule for compute-optimal pretraining.',
      },
      {
        title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding',
        authors: 'Jianlin Su et al.',
        year: 2021,
        arxivUrl: 'https://arxiv.org/abs/2104.09864',
        takeaway:
          'Introduces RoPE, encoding relative token distances via orthogonal rotations, now standard in Llama, Qwen, and Mistral.',
      },
    ],
    videos: [
      {
        title: "Let's build GPT: from scratch, in code, spelled out",
        creator: 'Andrej Karpathy',
        duration: '1 hr 56 min',
        url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
      },
      {
        title: 'Coding a Transformer from scratch on PyTorch',
        creator: 'Umar Jamil',
        duration: '2 hr 48 min',
        url: 'https://www.youtube.com/watch?v=ISNdQcPhsts',
      },
      {
        title: 'LLaMA 2 & RoPE / GQA / KV-Cache Explained',
        creator: 'Umar Jamil',
        duration: '1 hr 35 min',
        url: 'https://www.youtube.com/watch?v=Mn_9W1nCFLo',
      },
    ],
    books: [
      {
        title: 'The Illustrated Transformer & Annotated Transformer',
        authorOrSource: 'Jay Alammar / Harvard NLP',
        type: 'Interactive Book',
        url: 'https://nlp.seas.harvard.edu/annotated-transformer/',
        description: 'Line-by-line PyTorch walkthrough of the original Transformer paper.',
      },
      {
        title: 'Understanding Deep Learning (Chapter 12: Transformers)',
        authorOrSource: 'Simon J.D. Prince',
        type: 'Interactive Book',
        url: 'https://udlbook.github.io/udlbook/',
        description: 'Rigorous visual diagrams of self-attention, multi-head projections, and decoder masking.',
      },
    ],
  },
];
