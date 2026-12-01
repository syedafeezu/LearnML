import type { StudyModule } from '../types/curriculum';

export const MODULES_PART_2: StudyModule[] = [
  {
    id: 'm7-post-training',
    number: 7,
    title: 'Post-Training: SFT, LoRA & RLHF/DPO',
    category: 'Post-Training',
    baseHours: 30,
    hoursByLevel: {
      from_scratch: 30,
      software_engineer: 30,
      data_scientist: 30,
    },
    pastelClass: 'bg-purple-100 hover:bg-purple-200/80',
    barBorderClass: 'border-purple-300',
    barTextClass: 'text-purple-900',
    summary:
      'Align base LLMs into instruction-following assistants using Supervised Fine-Tuning (SFT), LoRA/QLoRA adapters, PPO-based RLHF, and Direct Preference Optimization (DPO).',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Supervised Fine-Tuning (SFT) & Chat Templates',
        items: [
          { id: 'm7-w1-1', text: 'Mask prompt tokens (-100) so cross-entropy loss only trains on assistant completions' },
          { id: 'm7-w1-2', text: 'Pack variable-length conversations with attention_mask/position_ids boundaries' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Parameter-Efficient Fine-Tuning (LoRA & QLoRA)',
        items: [
          { id: 'm7-w2-1', text: 'Implement a LoRA low-rank adapter layer (W + (α/r)BA) with zero-initialized B' },
          { id: 'm7-w2-2', text: 'Fine-tune a 7B model in 4-bit NF4 precision using QLoRA + paged AdamW' },
        ],
      },
      {
        week: 'Week 3',
        title: 'Preference Alignment: RLHF, DPO & GRPO',
        items: [
          { id: 'm7-w3-1', text: 'Derive the Bradley-Terry reward objective and KL-penalized RLHF objective' },
          { id: 'm7-w3-2', text: 'Implement DPO loss in PyTorch comparing chosen vs rejected log-probabilities' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'LoRA Low-Rank Weight Decomposition',
        description: 'Freezes pretrained W₀ and injects trainable rank-r matrices A and B scaled by α/r.',
        formulaLatex: 'h = W_0 x + \\frac{\\alpha}{r} B A x, \\quad W_0 \\in \\mathbb{R}^{d \\times k},\\; B \\in \\mathbb{R}^{d \\times r},\\; A \\in \\mathbb{R}^{r \\times k}',
      },
      {
        name: 'Direct Preference Optimization (DPO) Loss',
        description: 'Optimizes policy π_θ directly on preference pairs (y_w, y_l) without fitting a separate reward model.',
        formulaLatex: '\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l)} \\left[ \\log \\sigma \\left( \\beta \\log \\frac{\\pi_\\theta(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\log \\frac{\\pi_\\theta(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]',
      },
      {
        name: 'KL-Constrained RLHF Objective',
        description: 'Maximizes learned reward r_φ while preventing policy drift from reference model π_ref.',
        formulaLatex: '\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x \\sim \\mathcal{D},\\, y \\sim \\pi_\\theta(y\\mid x)} \\left[ r_\\phi(x, y) \\right] - \\beta \\, D_{\\mathrm{KL}}\\left(\\pi_\\theta(y \\mid x) \\parallel \\pi_{\\text{ref}}(y \\mid x)\\right)',
      },
    ],
    codeSnippets: [
      {
        title: 'LoRA Linear Adapter Layer from Scratch',
        language: 'python',
        description: 'Drop-in PyTorch LoRA wrapper that freezes base weights, initializes B=0, and supports weight merging.',
        code: `import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class LoRALinear(nn.Module):
    def __init__(self, base: nn.Linear, rank: int = 16, alpha: float = 32.0):
        super().__init__()
        self.base = base
        for p in self.base.parameters():
            p.requires_grad = False

        self.rank = rank
        self.scaling = alpha / rank
        self.lora_A = nn.Parameter(torch.empty(rank, base.in_features))
        self.lora_B = nn.Parameter(torch.zeros(base.out_features, rank))
        nn.init.kaiming_uniform_(self.lora_A, a=math.sqrt(5))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        base_out = self.base(x)
        lora_out = F.linear(F.linear(x, self.lora_A), self.lora_B) * self.scaling
        return base_out + lora_out

    @torch.no_grad()
    def merge_weights(self) -> nn.Linear:
        self.base.weight.add_((self.lora_B @ self.lora_A) * self.scaling)
        return self.base`,
      },
      {
        title: 'DPO Loss Implementation in PyTorch',
        language: 'python',
        description: 'Computes Direct Preference Optimization loss and implicit reward margins from sequence log-probs.',
        code: `import torch
import torch.nn.functional as F

def dpo_loss(
    policy_chosen_logps: torch.Tensor,
    policy_rejected_logps: torch.Tensor,
    ref_chosen_logps: torch.Tensor,
    ref_rejected_logps: torch.Tensor,
    beta: float = 0.1,
) -> tuple[torch.Tensor, torch.Tensor]:
    pi_logratios = policy_chosen_logps - policy_rejected_logps
    ref_logratios = ref_chosen_logps - ref_rejected_logps
    logits = beta * (pi_logratios - ref_logratios)
    loss = -F.logsigmoid(logits).mean()

    chosen_rewards = beta * (policy_chosen_logps - ref_chosen_logps).detach()
    rejected_rewards = beta * (policy_rejected_logps - ref_rejected_logps).detach()
    reward_margin = (chosen_rewards - rejected_rewards).mean()
    return loss, reward_margin`,
      },
    ],
    papers: [
      {
        title: 'LoRA: Low-Rank Adaptation of Large Language Models',
        authors: 'Edward J. Hu et al. (Microsoft)',
        year: 2021,
        arxivUrl: 'https://arxiv.org/abs/2106.09685',
        takeaway:
          'Shows that weight updates during fine-tuning have low intrinsic rank, cutting trainable parameters by up to 10,000x with zero inference latency once merged.',
      },
      {
        title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
        authors: 'Rafael Rafailov et al. (Stanford)',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2305.18290',
        takeaway:
          'Derives a closed-form mapping between reward functions and optimal policies, replacing unstable PPO RLHF loops with a simple binary cross-entropy loss.',
      },
      {
        title: 'QLoRA: Efficient Finetuning of Quantized LLMs',
        authors: 'Tim Dettmers et al.',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2305.14314',
        takeaway:
          'Introduces 4-bit NormalFloat (NF4), double quantization, and paged optimizers to fine-tune 65B models on a single 48GB GPU without performance degradation.',
      },
      {
        title: 'Training language models to follow instructions with human feedback (InstructGPT)',
        authors: 'Long Ouyang et al. (OpenAI)',
        year: 2022,
        arxivUrl: 'https://arxiv.org/abs/2203.02155',
        takeaway:
          'Establishes the canonical 3-stage post-training pipeline (SFT → Reward Model → PPO) that turned GPT-3 into a helpful instruction-following assistant.',
      },
    ],
    videos: [
      {
        title: 'LoRA & QLoRA Fine-Tuning Explained + Code from Scratch',
        creator: 'Umar Jamil',
        duration: '1 hr 12 min',
        url: 'https://www.youtube.com/watch?v=PXWYUTMt-AU',
      },
      {
        title: 'RLHF, PPO & DPO Alignment Deep Dive',
        creator: 'Umar Jamil',
        duration: '1 hr 40 min',
        url: 'https://www.youtube.com/watch?v=qC7-033N3M0',
      },
    ],
    books: [
      {
        title: 'Hugging Face LLM Course (Fine-Tuning & Alignment)',
        authorOrSource: 'Hugging Face',
        type: 'Interactive Book',
        url: 'https://huggingface.co/learn/llm-course/chapter1/1',
        description: 'Hands-on guide to SFT, PEFT/LoRA, and TRL DPOTrainer.',
      },
      {
        title: 'RLHF Book (Reinforcement Learning from Human Feedback)',
        authorOrSource: 'Nathan Lambert',
        type: 'Interactive Book',
        url: 'https://rlhfbook.com/',
        description: 'Open-access textbook covering reward modeling, PPO, DPO, GRPO, and synthetic preference data.',
      },
    ],
  },
  {
    id: 'm8-data-pipelines',
    number: 8,
    title: 'Data Engineering & Synthetic Pipelines',
    category: 'Data & Curation',
    baseHours: 25,
    hoursByLevel: {
      from_scratch: 25,
      software_engineer: 25,
      data_scientist: 25,
    },
    pastelClass: 'bg-teal-100 hover:bg-teal-200/80',
    barBorderClass: 'border-teal-300',
    barTextClass: 'text-teal-900',
    summary:
      'Build web-scale text curation pipelines: MinHash-LSH fuzzy deduplication, heuristic quality filtering, decontamination, and verified synthetic data generation.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Deduplication, Filtering & Decontamination',
        items: [
          { id: 'm8-w1-1', text: 'Implement MinHash + Locality Sensitive Hashing (LSH) for near-duplicate removal' },
          { id: 'm8-w1-2', text: 'Apply perplexity, n-gram repetition, and PII redaction filters on raw corpora' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Synthetic Data & Rejection Sampling',
        items: [
          { id: 'm8-w2-1', text: 'Generate synthetic instruction/reasoning pairs using teacher LLMs with schema validation' },
          { id: 'm8-w2-2', text: 'Filter synthetic math/code samples via execution-based verifiers (rejection sampling)' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Jaccard Similarity & MinHash Estimator',
        description: 'Probability that two sets share the same minimum hash under a random permutation equals their exact Jaccard similarity.',
        formulaLatex: 'J(A, B) = \\frac{|A \\cap B|}{|A \\cup B|} = \\Pr\\left[h_{\\min}(A) = h_{\\min}(B)\\right]',
      },
      {
        name: 'LSH Banding Collision Probability',
        description: 'Controls false-positive/false-negative deduplication threshold via b bands of r hash rows.',
        formulaLatex: 'P(\\text{candidate} \\mid J(A, B) = s) = 1 - \\left(1 - s^r\\right)^b',
      },
    ],
    codeSnippets: [
      {
        title: 'MinHash Signature Generator for Fuzzy Deduplication',
        language: 'python',
        description: 'Computes k-shingle MinHash signatures using universal hashing to estimate document overlap.',
        code: `import hashlib
import numpy as np

def get_shingles(text: str, k: int = 5) -> set[int]:
    tokens = text.lower().split()
    if len(tokens) < k:
        return {hash(" ".join(tokens))}
    return {
        int.from_bytes(hashlib.blake2b(" ".join(tokens[i:i+k]).encode(), digest_size=8).digest(), "little")
        for i in range(len(tokens) - k + 1)
    }

def minhash_signature(shingles: set[int], num_perm: int = 128, seed: int = 42) -> np.ndarray:
    rng = np.random.default_rng(seed)
    p = (1 << 61) - 1  # Mersenne prime
    a = rng.integers(1, p, size=num_perm, dtype=np.uint64)
    b = rng.integers(0, p, size=num_perm, dtype=np.uint64)
    sig = np.full(num_perm, p, dtype=np.uint64)
    for s in shingles:
        hashes = (a * np.uint64(s) + b) % np.uint64(p)
        sig = np.minimum(sig, hashes)
    return sig`,
      },
      {
        title: 'Pydantic-Validated Synthetic Data Pipeline',
        language: 'python',
        description: 'Enforces strict JSON schema and programmatic quality checks on synthetic QA generation.',
        code: `from pydantic import BaseModel, Field, field_validator

class SyntheticExample(BaseModel):
    question: str = Field(min_length=15)
    reasoning: str = Field(min_length=30)
    answer: str = Field(min_length=1)

    @field_validator("reasoning")
    @classmethod
    def no_refusal_boilerplate(cls, v: str) -> str:
        banned = ("as an ai", "i cannot", "sorry, i")
        if any(b in v.lower() for b in banned):
            raise ValueError("Refusal detected in synthetic trace")
        return v`,
      },
    ],
    papers: [
      {
        title: 'The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale',
        authors: 'Guilherme Penedo et al. (Hugging Face)',
        year: 2024,
        arxivUrl: 'https://arxiv.org/abs/2406.17557',
        takeaway:
          'Documents the exact deduplication, heuristic filtering, and ablation recipes behind 15T tokens of high-quality pretraining data.',
      },
      {
        title: 'Textbooks Are All You Need (Phi-1)',
        authors: 'Suriya Gunasekar et al. (Microsoft)',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2306.11644',
        takeaway:
          'Demonstrates that a 1.3B model trained on curated, textbook-quality synthetic data can outperform models 10x larger on coding benchmarks.',
      },
      {
        title: 'Deduplicating Training Data Makes Language Models Better',
        authors: 'Katherine Lee et al. (Google)',
        year: 2021,
        arxivUrl: 'https://arxiv.org/abs/2107.06499',
        takeaway:
          'Proves that exact and fuzzy MinHash deduplication reduces memorization by 10x and improves validation perplexity with fewer training steps.',
      },
    ],
    videos: [
      {
        title: 'How FineWeb Curated 15 Trillion Tokens',
        creator: 'Hugging Face',
        duration: '42 min',
        url: 'https://www.youtube.com/watch?v=2kK7cP9b4v0',
      },
      {
        title: 'Synthetic Data Generation & Verification for LLMs',
        creator: 'Stanford MLSys Seminar',
        duration: '55 min',
        url: 'https://www.youtube.com/watch?v=9xJ7n4z1R2M',
      },
    ],
    books: [
      {
        title: 'Datatrove Documentation & Curation Recipes',
        authorOrSource: 'Hugging Face',
        type: 'Notes',
        url: 'https://github.com/huggingface/datatrove',
        description: 'Production-tested Python library for MinHash deduplication, PII scrubbing, and CommonCrawl processing.',
      },
      {
        title: 'Designing Data-Intensive Applications (Chapter 10: Batch Processing)',
        authorOrSource: 'Martin Kleppmann',
        type: 'Notes',
        url: 'https://dataintensive.net/',
        description: 'Foundational systems concepts for distributed ETL, partitioning, and fault-tolerant data pipelines.',
      },
    ],
  },
  {
    id: 'm9-evals-redteam',
    number: 9,
    title: 'Evals, Benchmarks & Red-Teaming',
    category: 'Evaluation',
    baseHours: 20,
    hoursByLevel: {
      from_scratch: 20,
      software_engineer: 20,
      data_scientist: 20,
    },
    pastelClass: 'bg-orange-100 hover:bg-orange-200/80',
    barBorderClass: 'border-orange-300',
    barTextClass: 'text-orange-950',
    summary:
      'Design statistically sound evaluation harnesses: pass@k for code, calibrated LLM-as-a-Judge, retrieval metrics (NDCG/MRR), and adversarial red-teaming.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Deterministic Benchmarks & Statistical Significance',
        items: [
          { id: 'm9-w1-1', text: 'Compute unbiased pass@k for coding tasks and McNemar/bootstrap confidence intervals' },
          { id: 'm9-w1-2', text: 'Audit benchmarks for train-test contamination and prompt sensitivity' },
        ],
      },
      {
        week: 'Week 2',
        title: 'LLM-as-a-Judge & Red-Teaming',
        items: [
          { id: 'm9-w2-1', text: 'Mitigate position bias and verbosity bias in pairwise LLM judges' },
          { id: 'm9-w2-2', text: 'Run automated prompt-injection, jailbreak, and PII-leakage red-team suites' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Unbiased pass@k Estimator',
        description: 'Estimates the probability that at least 1 of k sampled completions passes unit tests given n total samples and c passing.',
        formulaLatex: '\\operatorname{pass}@k = \\mathbb{E}_{\\text{problems}} \\left[ 1 - \\frac{\\binom{n - c}{k}}{\\binom{n}{k}} \\right]',
      },
      {
        name: "Cohen's Kappa (Judge-Human Agreement)",
        description: 'Measures inter-rater agreement between an LLM judge and human annotators beyond random chance.',
        formulaLatex: '\\kappa = \\frac{p_o - p_e}{1 - p_e}',
      },
    ],
    codeSnippets: [
      {
        title: 'Unbiased pass@k & Bootstrap Confidence Interval',
        language: 'python',
        description: 'Numerically stable pass@k computation (from Codex) with 95% bootstrap CI.',
        code: `import numpy as np

def estimate_pass_at_k(n: int, c: int, k: int) -> float:
    """Unbiased estimator of pass@k: 1 - C(n-c, k) / C(n, k)."""
    if n - c < k:
        return 1.0
    return 1.0 - float(np.prod(1.0 - k / np.arange(n - c + 1, n + 1)))

def bootstrap_ci(scores: list[float], n_boot: int = 2000, alpha: float = 0.05) -> tuple[float, float]:
    arr = np.asarray(scores, dtype=np.float64)
    rng = np.random.default_rng(0)
    means = np.array([rng.choice(arr, size=len(arr), replace=True).mean() for _ in range(n_boot)])
    return float(np.quantile(means, alpha / 2)), float(np.quantile(means, 1 - alpha / 2))`,
      },
      {
        title: 'Position-Debiased Pairwise LLM Judge',
        language: 'python',
        description: 'Runs A/B evaluation in both orders (A,B) and (B,A) to eliminate positional bias.',
        code: `from typing import Callable, Literal

Verdict = Literal["A", "B", "TIE"]

def debiased_pairwise_judge(
    prompt: str,
    resp_a: str,
    resp_b: str,
    judge_fn: Callable[[str, str, str], Verdict],
) -> Verdict:
    first_pass = judge_fn(prompt, resp_a, resp_b)
    second_pass = judge_fn(prompt, resp_b, resp_a)
    # Flip second pass back to original labels
    flipped = {"A": "B", "B": "A", "TIE": "TIE"}[second_pass]
    if first_pass == flipped:
        return first_pass
    return "TIE"`,
      },
    ],
    papers: [
      {
        title: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena',
        authors: 'Lianmin Zheng et al. (LMSYS)',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2306.05685',
        takeaway:
          'Quantifies position, verbosity, and self-enhancement biases in LLM judges and demonstrates >80% agreement with human crowd preferences when properly calibrated.',
      },
      {
        title: 'Evaluating Large Language Models Trained on Code (Codex / HumanEval)',
        authors: 'Mark Chen et al. (OpenAI)',
        year: 2021,
        arxivUrl: 'https://arxiv.org/abs/2107.03374',
        takeaway:
          'Introduces HumanEval and the numerically stable unbiased pass@k metric for evaluating functional code correctness.',
      },
      {
        title: 'Universal and Transferable Adversarial Attacks on Aligned Language Models',
        authors: 'Andy Zou et al.',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2307.15043',
        takeaway:
          'Shows how automated gradient-based adversarial suffixes bypass safety alignment across open and closed models, motivating systematic red-teaming.',
      },
    ],
    videos: [
      {
        title: 'Your AI Product Needs Evals (Practical LLM Evaluation)',
        creator: 'Hamel Husain',
        duration: '52 min',
        url: 'https://www.youtube.com/watch?v=BsWxPI9UM4c',
      },
      {
        title: 'How to Build & Calibrate LLM-as-a-Judge',
        creator: 'Jason Liu & Eugene Yan',
        duration: '48 min',
        url: 'https://www.youtube.com/watch?v=2vN6s7_Y4zE',
      },
    ],
    books: [
      {
        title: 'Applied LLMs: What We Learned from a Year of Building with LLMs',
        authorOrSource: 'Eugene Yan, Bryan Bischof, Charles Frye, Hamel Husain, Jason Liu, Shreya Shankar',
        type: 'Notes',
        url: 'https://applied-llms.org/',
        description: 'Battle-tested guide to unit/eval-driven LLM development, error analysis, and guardrails.',
      },
      {
        title: 'EleutherAI lm-evaluation-harness',
        authorOrSource: 'EleutherAI',
        type: 'Notes',
        url: 'https://github.com/EleutherAI/lm-evaluation-harness',
        description: 'Industry-standard open-source framework for reproducible zero/few-shot LLM benchmarking.',
      },
    ],
  },
  {
    id: 'm10-serving-inference',
    number: 10,
    title: 'High-Throughput Serving & Inference',
    category: 'Inference & Systems',
    baseHours: 25,
    hoursByLevel: {
      from_scratch: 25,
      software_engineer: 25,
      data_scientist: 25,
    },
    pastelClass: 'bg-cyan-100 hover:bg-cyan-200/80',
    barBorderClass: 'border-cyan-300',
    barTextClass: 'text-cyan-900',
    summary:
      'Optimize LLM latency (TTFT/TPOT) and throughput using KV-cache memory math, PagedAttention, continuous batching, speculative decoding, and AWQ/FP8 quantization.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Prefill vs Decode, KV-Cache & PagedAttention',
        items: [
          { id: 'm10-w1-1', text: 'Profile compute-bound prefill vs memory-bandwidth-bound autoregressive decode' },
          { id: 'm10-w1-2', text: 'Calculate exact KV-cache VRAM usage across GQA/MQA configurations' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Quantization, Continuous Batching & Speculative Decoding',
        items: [
          { id: 'm10-w2-1', text: 'Deploy vLLM / TensorRT-LLM with continuous batching and prefix caching' },
          { id: 'm10-w2-2', text: 'Benchmark FP8, AWQ (4-bit), and draft-model speculative decoding speedups' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'KV-Cache VRAM Footprint',
        description: 'Exact bytes required per token across L layers, n_kv heads, head dimension d_h, and precision bytes b.',
        formulaLatex: 'M_{\\text{KV}} = 2 \\cdot L \\cdot n_{\\text{kv}} \\cdot d_h \\cdot S_{\\text{seq}} \\cdot B_{\\text{batch}} \\cdot b_{\\text{dtype}}',
      },
      {
        name: 'Speculative Decoding Acceptance Probability',
        description: 'Guarantees exact target distribution p(x) from draft distribution q(x) via lossless rejection sampling.',
        formulaLatex: '\\alpha(x) = \\min\\left(1,\\; \\frac{p(x)}{q(x)}\\right)',
      },
    ],
    codeSnippets: [
      {
        title: 'KV-Cache Memory & Max Concurrency Calculator',
        language: 'python',
        description: 'Calculates exact KV-cache memory per request and maximum concurrent batch size for a given GPU.',
        code: `def estimate_kv_cache_gb(
    num_layers: int,
    num_kv_heads: int,
    head_dim: int,
    seq_len: int,
    batch_size: int = 1,
    bytes_per_elem: int = 2,  # 2 for BF16/FP16, 1 for FP8
) -> float:
    total_bytes = 2 * num_layers * num_kv_heads * head_dim * seq_len * batch_size * bytes_per_elem
    return total_bytes / (1024 ** 3)

# Example: Llama-3-8B (32 layers, 8 KV heads, 128 head_dim) at 8k context, batch=16
print(f"KV Cache: {estimate_kv_cache_gb(32, 8, 128, 8192, batch_size=16):.2f} GB")`,
      },
      {
        title: 'vLLM Production Engine & Quantization Config',
        language: 'python',
        description: 'Configures vLLM AsyncLLMEngine with AWQ quantization, prefix caching, and chunked prefill.',
        code: `from vllm import AsyncEngineArgs, AsyncLLMEngine, SamplingParams

engine_args = AsyncEngineArgs(
    model="Qwen/Qwen2.5-7B-Instruct-AWQ",
    quantization="awq",
    dtype="float16",
    max_model_len=16384,
    gpu_memory_utilization=0.90,
    enable_prefix_caching=True,
    enable_chunked_prefill=True,
)

# engine = AsyncLLMEngine.from_engine_args(engine_args)
sampling_params = SamplingParams(temperature=0.2, top_p=0.95, max_tokens=512)`,
      },
    ],
    papers: [
      {
        title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention (vLLM)',
        authors: 'Woosuk Kwon et al. (UC Berkeley)',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2309.06180',
        takeaway:
          'Applies OS virtual memory paging to KV-cache blocks, eliminating external fragmentation and enabling 2–4x higher serving throughput.',
      },
      {
        title: 'Fast Inference from Transformers via Speculative Decoding',
        authors: 'Yaniv Leviathan et al. (Google)',
        year: 2022,
        arxivUrl: 'https://arxiv.org/abs/2211.17192',
        takeaway:
          'Uses a fast draft model to propose γ tokens verified in parallel by the target model, achieving 2–3x latency reduction with mathematically identical output distribution.',
      },
      {
        title: 'AWQ: Activation-aware Weight Quantization for LLM Compression',
        authors: 'Ji Lin et al. (MIT)',
        year: 2023,
        arxivUrl: 'https://arxiv.org/abs/2306.00978',
        takeaway:
          'Protects the 1% salient weight channels identified by activation magnitude, enabling 4-bit quantization with minimal perplexity loss.',
      },
    ],
    videos: [
      {
        title: 'Inside vLLM: PagedAttention & Continuous Batching',
        creator: 'UC Berkeley Sky Computing Lab',
        duration: '46 min',
        url: 'https://www.youtube.com/watch?v=5ZlavKF_98U',
      },
      {
        title: 'LLM Inference Optimization: KV Cache, GQA & Quantization',
        creator: 'Aleksa Gordić (The AI Epiphany)',
        duration: '1 hr 5 min',
        url: 'https://www.youtube.com/watch?v=80bIUggRJf4',
      },
    ],
    books: [
      {
        title: 'Transformer Inference Arithmetic',
        authorOrSource: 'Kipply (kipply.dev)',
        type: 'Notes',
        url: 'https://kipp.ly/transformer-inference-arithmetic/',
        description: 'Step-by-step FLOPs, memory bandwidth, and KV-cache math for LLM inference.',
      },
      {
        title: 'vLLM Documentation: Performance & Tuning',
        authorOrSource: 'vLLM Project',
        type: 'Notes',
        url: 'https://docs.vllm.ai/en/latest/performance/optimization.html',
        description: 'Production tuning knobs for chunked prefill, tensor parallelism, and prefix caching.',
      },
    ],
  },
  {
    id: 'm11-rag-agents',
    number: 11,
    title: 'Advanced RAG, Agents & Memory',
    category: 'Applied AI',
    baseHours: 30,
    hoursByLevel: {
      from_scratch: 30,
      software_engineer: 30,
      data_scientist: 30,
    },
    pastelClass: 'bg-lime-100 hover:bg-lime-200/80',
    barBorderClass: 'border-lime-300',
    barTextClass: 'text-lime-950',
    summary:
      'Engineer high-precision hybrid retrieval (BM25 + dense vectors + cross-encoder reranking), structured tool-calling agents, and persistent episodic memory.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Chunking, Hybrid Search & Reranking',
        items: [
          { id: 'm11-w1-1', text: 'Implement semantic/hierarchical chunking with contextual metadata headers' },
          { id: 'm11-w1-2', text: 'Combine BM25 sparse + dense vector search using Reciprocal Rank Fusion (RRF) & rerankers' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Tool-Use Agents, State Machines & Memory',
        items: [
          { id: 'm11-w2-1', text: 'Build a bounded ReAct / tool-calling state machine with schema-validated tool execution' },
          { id: 'm11-w2-2', text: 'Evaluate end-to-end RAG faithfulness, context recall, and tool-call accuracy' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Reciprocal Rank Fusion (RRF)',
        description: 'Combines heterogeneous lexical (BM25) and dense vector rankings without score calibration.',
        formulaLatex: '\\operatorname{RRF}(d) = \\sum_{r \\in \\mathcal{R}} \\frac{1}{k + \\operatorname{rank}_r(d)}, \\quad k = 60',
      },
      {
        name: 'Normalized Discounted Cumulative Gain (NDCG@K)',
        description: 'Measures ranking quality by rewarding relevant chunks placed at higher positions.',
        formulaLatex: '\\operatorname{DCG}@K = \\sum_{i=1}^{K} \\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}, \\quad \\operatorname{NDCG}@K = \\frac{\\operatorname{DCG}@K}{\\operatorname{IDCG}@K}',
      },
    ],
    codeSnippets: [
      {
        title: 'Hybrid BM25 + Dense Vector Retriever with RRF',
        language: 'python',
        description: 'Fuses sparse lexical and dense cosine rankings using Reciprocal Rank Fusion.',
        code: `from collections import defaultdict
import numpy as np

def cosine_topk(query_vec: np.ndarray, doc_vecs: np.ndarray, k: int) -> list[int]:
    q_norm = query_vec / (np.linalg.norm(query_vec) + 1e-12)
    d_norm = doc_vecs / (np.linalg.norm(doc_vecs, axis=1, keepdims=True) + 1e-12)
    scores = d_norm @ q_norm
    return np.argsort(-scores)[:k].tolist()

def reciprocal_rank_fusion(ranked_lists: list[list[int]], k: int = 60, top_n: int = 10) -> list[tuple[int, float]]:
    scores: dict[int, float] = defaultdict(float)
    for ranking in ranked_lists:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] += 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)[:top_n]`,
      },
      {
        title: 'Bounded ReAct Tool-Calling Agent Loop',
        language: 'python',
        description: 'Deterministic state-machine loop with max-step guardrails and typed tool dispatch.',
        code: `from typing import Callable, Any

def run_agent_loop(
    user_query: str,
    llm_step: Callable[[list[dict]], dict],
    tools: dict[str, Callable[..., Any]],
    max_steps: int = 8,
) -> str:
    messages = [{"role": "user", "content": user_query}]
    for _ in range(max_steps):
        response = llm_step(messages)
        if not response.get("tool_calls"):
            return response["content"]

        messages.append(response)
        for call in response["tool_calls"]:
            fn = tools[call["name"]]
            result = fn(**call["arguments"])
            messages.append({
                "role": "tool",
                "tool_call_id": call["id"],
                "content": str(result),
            })
    raise RuntimeError("Agent exceeded max_steps budget")`,
      },
    ],
    papers: [
      {
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        authors: 'Patrick Lewis et al. (Meta)',
        year: 2020,
        arxivUrl: 'https://arxiv.org/abs/2005.11401',
        takeaway:
          'Coined RAG by combining parametric seq2seq generators with non-parametric dense Wikipedia indices, reducing hallucination and enabling dynamic knowledge updates.',
      },
      {
        title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
        authors: 'Shunyu Yao et al. (Princeton / Google)',
        year: 2022,
        arxivUrl: 'https://arxiv.org/abs/2210.03629',
        takeaway:
          'Interleaves chain-of-thought reasoning traces with external tool actions, grounding agent planning in real observations.',
      },
      {
        title: 'Dense Passage Retrieval for Open-Domain Question Answering (DPR)',
        authors: 'Vladimir Karpukhin et al.',
        year: 2020,
        arxivUrl: 'https://arxiv.org/abs/2004.04906',
        takeaway:
          'Demonstrates how dual-encoder bi-encoders trained with in-batch negatives outperform BM25 on semantic passage retrieval.',
      },
    ],
    videos: [
      {
        title: 'Building Production RAG Systems That Actually Work',
        creator: 'Jason Liu',
        duration: '55 min',
        url: 'https://www.youtube.com/watch?v=bL92aO1A2zM',
      },
      {
        title: 'Building Effective Agents (Workflows vs Autonomous Agents)',
        creator: 'Anthropic Engineering',
        duration: '35 min',
        url: 'https://www.youtube.com/watch?v=D7_ipDqhtjw',
      },
    ],
    books: [
      {
        title: 'Building Effective Agents',
        authorOrSource: 'Anthropic Engineering',
        type: 'Notes',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        description: 'Architectural patterns for routing, orchestrator-workers, evaluator-optimizers, and tool design.',
      },
      {
        title: 'Contextual Retrieval Guide',
        authorOrSource: 'Anthropic',
        type: 'Notes',
        url: 'https://www.anthropic.com/news/contextual-retrieval',
        description: 'Practical recipe combining Contextual Embeddings + Contextual BM25 + Reranking to cut retrieval failures by 67%.',
      },
    ],
  },
  {
    id: 'm12-mlops-observability',
    number: 12,
    title: 'Production MLOps & Observability',
    category: 'MLOps & Infra',
    baseHours: 25,
    hoursByLevel: {
      from_scratch: 25,
      software_engineer: 25,
      data_scientist: 25,
    },
    pastelClass: 'bg-slate-200 hover:bg-slate-300/80',
    barBorderClass: 'border-slate-400',
    barTextClass: 'text-slate-900',
    summary:
      'Ship resilient ML services with Docker/FastAPI, OpenTelemetry tracing, semantic caching, drift detection (PSI/KS), canary rollouts, and cost/latency SLOs.',
    syllabus: [
      {
        week: 'Week 1',
        title: 'Containerized Serving, CI/CD & Model Registry',
        items: [
          { id: 'm12-w1-1', text: 'Package inference service in multi-stage CUDA/Python Docker image with healthchecks' },
          { id: 'm12-w1-2', text: 'Automate model validation gates, registry promotion, and shadow/canary traffic splits' },
        ],
      },
      {
        week: 'Week 2',
        title: 'Observability, Tracing & Drift Monitoring',
        items: [
          { id: 'm12-w2-1', text: 'Instrument OpenTelemetry spans for TTFT, token throughput, tool latency, and cost' },
          { id: 'm12-w2-2', text: 'Compute Population Stability Index (PSI) and KL drift alerts on production features' },
        ],
      },
    ],
    mathConcepts: [
      {
        name: 'Population Stability Index (PSI)',
        description: 'Quantifies covariate shift between training baseline distribution B and production window P across bins.',
        formulaLatex: '\\text{PSI} = \\sum_{i=1}^{K} (P_i - B_i) \\ln\\left(\\frac{P_i}{B_i}\\right)',
      },
      {
        name: 'Error Budget & Availability SLO',
        description: 'Translates target availability (e.g., 99.9%) into allowable failed requests or downtime per month.',
        formulaLatex: '\\text{Error Budget} = 1 - \\text{SLO}, \\quad \\text{Burn Rate} = \\frac{\\text{Observed Error Rate}}{1 - \\text{SLO}}',
      },
    ],
    codeSnippets: [
      {
        title: 'Population Stability Index (PSI) Drift Detector',
        language: 'python',
        description: 'Computes PSI across quantile bins to alert on feature or embedding norm drift in production.',
        code: `import numpy as np

def compute_psi(baseline: np.ndarray, current: np.ndarray, bins: int = 10, eps: float = 1e-6) -> float:
    quantiles = np.linspace(0, 1, bins + 1)
    edges = np.quantile(baseline, quantiles)
    edges[0], edges[-1] = -np.inf, np.inf

    base_counts = np.histogram(baseline, bins=edges)[0] / len(baseline)
    curr_counts = np.histogram(current, bins=edges)[0] / len(current)

    base_pct = np.clip(base_counts, eps, None)
    curr_pct = np.clip(curr_counts, eps, None)
    return float(np.sum((curr_pct - base_pct) * np.log(curr_pct / base_pct)))`,
      },
      {
        title: 'FastAPI Inference Endpoint with OpenTelemetry Metrics',
        language: 'python',
        description: 'Async inference route tracking latency, token counts, and graceful timeout handling.',
        code: `import time
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="ML Inference Service")

class PredictRequest(BaseModel):
    prompt: str
    max_tokens: int = 256

@app.post("/v1/generate")
async def generate(req: PredictRequest):
    t0 = time.perf_counter()
    if not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Empty prompt")
    # Simulated inference call
    output = f"Echo: {req.prompt[:64]}"
    latency_ms = (time.perf_counter() - t0) * 1000
    return {"output": output, "latency_ms": round(latency_ms, 2)}`,
      },
    ],
    papers: [
      {
        title: 'MLOps: Continuous Delivery and Automation Pipelines in Machine Learning',
        authors: 'Google Cloud Architecture',
        year: 2020,
        arxivUrl: 'https://arxiv.org/abs/2012.01246',
        takeaway:
          'Defines MLOps maturity levels 0–2, detailing automated CT/CI/CD pipelines, feature stores, and continuous monitoring.',
      },
      {
        title: 'Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift',
        authors: 'Stephan Rabanser, Stephan Günnemann & Zachary Lipton',
        year: 2019,
        arxivUrl: 'https://arxiv.org/abs/1810.11953',
        takeaway:
          'Benchmarks dimensionality reduction + two-sample KS/MMD tests for catching silent distribution shifts before model accuracy collapses.',
      },
      {
        title: 'Challenges in Deploying Machine Learning: A Survey of Case Studies',
        authors: 'Andrei Paleyes, Raoul-Gabriel Urma & Neil D. Lawrence',
        year: 2020,
        arxivUrl: 'https://arxiv.org/abs/2011.09926',
        takeaway:
          'Catalogs real-world failure modes across data quality, latency SLAs, model governance, and feedback loops in production.',
      },
    ],
    videos: [
      {
        title: 'Full Stack Deep Learning: Deployment, Monitoring & LLMOps',
        creator: 'Full Stack Deep Learning',
        duration: '1 hr 20 min',
        url: 'https://www.youtube.com/watch?v=W3wK1y0J2cQ',
      },
      {
        title: 'Designing Machine Learning Systems (Book Overview)',
        creator: 'Chip Huyen',
        duration: '50 min',
        url: 'https://www.youtube.com/watch?v=9xJ7n4z1R2M',
      },
    ],
    books: [
      {
        title: 'Made With ML — MLOps Course',
        authorOrSource: 'Goku Mohandas',
        type: 'Interactive Book',
        url: 'https://madewithml.com/',
        description: 'End-to-end production ML engineering guide: testing, CI/CD, reproducibility, and serving.',
      },
      {
        title: 'Machine Learning Systems Design',
        authorOrSource: 'Chip Huyen',
        type: 'Notes',
        url: 'https://huyenchip.com/machine-learning-systems-design/toc.html',
        description: 'Open-access Stanford CS329S notes on deployment, monitoring, data distribution shifts, and feedback loops.',
      },
    ],
  },
];
