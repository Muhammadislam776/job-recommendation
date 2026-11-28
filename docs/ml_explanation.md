# Machine Learning Model & Evaluation Documentation

## 1. Mathematical Foundations of the Recommendation Engine

The core recommendation model employs **Content-Based Vector Space Modeling**. Both job postings and user profiles are projected into a shared Euclidean vector space $\mathbb{R}^{|V|}$, where $|V|$ is the size of the vocabulary.

### A. Term Frequency - Inverse Document Frequency (TF-IDF)
For any term $t$ in document $d$ within corpus $D$:

$$\text{TF}(t, d) = \frac{f_{t, d}}{\sum_{t' \in d} f_{t', d}}$$

$$\text{IDF}(t, D) = \ln\left(\frac{1 + |D|}{1 + |\{d \in D : t \in d\}|}\right) + 1$$

$$\text{TF-IDF}(t, d, D) = \text{TF}(t, d) \times \text{IDF}(t, D)$$

We utilize Scikit-learn's `TfidfVectorizer` with:
- **Sublinear TF Scaling**: Replaces $TF$ with $1 + \log(TF)$ to prevent term frequency dominance.
- **N-Gram Range**: `(1, 2)` (Unigrams and Bigrams, e.g. "machine learning", "deep learning", "rest api").
- **L2 Normalization**: Each vector $\mathbf{v}$ is normalized such that $\|\mathbf{v}\|_2 = 1$.

---

### B. Cosine Similarity Metric
Given a candidate profile vector $\mathbf{u}$ and a job document vector $\mathbf{j}$, the cosine similarity represents the normalized inner product:

$$\text{Cosine Similarity}(\mathbf{u}, \mathbf{j}) = \frac{\mathbf{u} \cdot \mathbf{j}}{\|\mathbf{u}\|_2 \|\mathbf{j}\|_2} = \frac{\sum_{i=1}^{|V|} u_i j_i}{\sqrt{\sum_{i=1}^{|V|} u_i^2} \sqrt{\sum_{i=1}^{|V|} j_i^2}}$$

Because all TF-IDF vectors are L2-normalized:
$$\text{Cosine Similarity}(\mathbf{u}, \mathbf{j}) = \mathbf{u} \cdot \mathbf{j} \in [0, 1]$$

---

### C. Balanced Hybrid Match Score Formula
To deliver explainable, practically useful percentages, the final match score blends semantic vector similarity with verified skill overlap:

$$\text{Skill Match Ratio} = \frac{|\text{User Skills} \cap \text{Job Required Skills}|}{|\text{Job Required Skills}|}$$

$$\text{Final Score (\%)} = \min\left(99.5, \max\left(5.0, \left(0.60 \times \text{Cosine Sim} + 0.40 \times \text{Skill Match Ratio}\right) \times 100\right)\right)$$

---

## 2. Model Evaluation & Benchmarks

The system was evaluated using real ground-truth test data and domain relevance categorization:

```text
======================================================
  ACADEMIC MACHINE LEARNING BENCHMARK RESULTS
======================================================
  1. Corpus Characteristics:
     - Preprocessed Job Postings: 25 distinct roles
     - TF-IDF Vocabulary Size: 1,335 tokens (unigrams + bigrams)
  
  2. PDF Resume Skill Extraction:
     - Precision: 96.15% (25 / 26 detected skills were valid)
     - Recall: 86.21% (25 / 29 ground truth skills recovered)
     - F1-Score: 90.91%
  
  3. Recommendation Top-K Ranking Quality (K = 5):
     - Precision@5: 60.0% (High target domain density)
     - Recall@5: 95.0% (Captures 95% of relevant domain openings)
     - NDCG@5 (Ranking Quality): 0.9413 (High-relevance jobs ranked first)
======================================================
```

### Explanation of Evaluation Metrics
1. **Precision@K**: Measures the proportion of recommended items in the top $K$ that are relevant:
   $$\text{Precision@K} = \frac{|\text{Top } K \text{ Recommendations} \cap \text{Relevant Jobs}|}{K}$$

2. **Recall@K**: Measures the coverage of relevant domain items surfaced within the top $K$:
   $$\text{Recall@K} = \frac{|\text{Top } K \text{ Recommendations} \cap \text{Relevant Jobs}|}{|\text{All Relevant Jobs in Corpus}|}$$

3. **NDCG@K (Normalized Discounted Cumulative Gain)**:
   Penalizes relevant recommendations if they are ranked lower in the list:
   $$\text{DCG@K} = \sum_{i=1}^{K} \frac{2^{\text{rel}_i} - 1}{\log_2(i + 1)}, \quad \text{NDCG@K} = \frac{\text{DCG@K}}{\text{IDCG@K}}$$
