# ProductReviewLens AI
### AI-Powered Product Review Classification Using Deep Learning

ProductReviewLens AI is a machine learning project that automatically classifies application reviews into meaningful product-related categories using Natural Language Processing (NLP) and deep learning.

The project investigates traditional machine learning and neural network approaches, including TF-IDF with SVM, BiLSTM, Attention-BiLSTM, and fine-tuned DistilBERT.

The final application is designed to support structured analysis of user feedback and help identify product quality, usability, pricing, and reliability concerns.

---

## Project Overview

Online application reviews contain valuable information about user experiences, product limitations, and technical issues. However, manually analyzing large volumes of reviews is time-consuming.

ProductReviewLens AI addresses this problem through automated four-class review classification.

**Core objectives:**
- Classify application reviews into four product-related categories.
- Compare traditional machine learning and deep learning approaches.
- Evaluate model performance using Accuracy, Macro-F1, and Weighted-F1.
- Analyze classification errors and model generalization.
- Provide an inference interface for new review text.

## Classification Categories

| Category | Description |
|---|---|
| App Features & Usability | Features, interface, navigation, and usability feedback |
| Pricing & Access | Subscription, payment, pricing, and access-related feedback |
| Response Quality | Answer quality, relevance, and response-related feedback |
| Technical Reliability | Errors, crashes, bugs, and technical performance issues |

## Model Architectures

The project evaluates four approaches:

1. **TF-IDF + SVM** — Traditional machine learning baseline.
2. **Basic BiLSTM** — Bidirectional LSTM text classification model.
3. **Attention BiLSTM** — BiLSTM enhanced with an attention mechanism.
4. **DistilBERT** — Fine-tuned pretrained Transformer model.

Three random seeds were used for the neural model validation experiments:

`42`, `123`, `2026`

The selected deployment checkpoint is DistilBERT Seed 123.

## Model Performance

### Validation Results

The following results represent the saved validation experiments. Neural model scores are reported as three-seed means and standard deviations.

| Model | Validation Accuracy | Validation Macro-F1 |
|---|---:|---:|
| Basic BiLSTM | 91.55% ± 1.00% | 90.49% ± 1.16% |
| Attention BiLSTM | 93.52% ± 0.58% | 92.71% ± 0.71% |
| DistilBERT | 97.43% ± 0.10% | 97.10% ± 0.15% |

The SVM baseline results are available in `results/svm_metrics.json`.

### Final Frozen Test Evaluation

The selected DistilBERT Seed 123 checkpoint was evaluated on the frozen test set.

| Metric | Score |
|---|---:|
| Accuracy | 66.00% |
| Macro Precision | 66.34% |
| Macro Recall | 66.00% |
| Macro-F1 | 65.79% |
| Weighted-F1 | 65.79% |

The validation-to-test performance gap indicates a generalization problem that requires further investigation. The test results are reported as observed; the test set was not modified to improve the scores.

## Dataset

The project uses three prepared dataset splits:

| Dataset | Records |
|---|---:|
| Training | 11,860 |
| Validation | 2,965 |
| Frozen Test | 200 |
| **Total** | **15,025** |

The frozen test set contains 50 examples per classification category.

Dataset files:

- `data/processed/train.csv`
- `data/processed/validation.csv`
- `data/processed/frozen_test_set.csv`

The frozen test set should remain unchanged to preserve evaluation integrity.


## Project Architecture

The following architecture illustrates the end-to-end review classification pipeline, from user input and text preprocessing to Transformer-based inference and structured prediction output.

```mermaid
flowchart TB

    subgraph INPUT["01 | INPUT LAYER"]
        A["User Review Text"]
        B["Application Metadata"]
        C["Review Input Interface"]
        A --> C
        B --> C
    end

    subgraph PREPROCESS["02 | TEXT PREPROCESSING"]
        D["Input Validation"]
        E["Text Normalization"]
        F["DistilBERT Tokenization"]
        G["Input IDs + Attention Mask"]
        D --> E --> F --> G
    end

    subgraph MODEL["03 | MODEL INFERENCE ENGINE"]
        H["Fine-Tuned DistilBERT"]
        I["Transformer Encoder"]
        J["Classification Head"]
        K["Logits"]
        L["Softmax Probability Layer"]
        H --> I --> J --> K --> L
    end

    subgraph OUTPUT["04 | PREDICTION OUTPUT"]
        M["Predicted Category"]
        N["Confidence Score"]
        O["Class-wise Probabilities"]
        P["Structured JSON Response"]
        M --> P
        N --> P
        O --> P
    end

    subgraph APP["05 | APPLICATION LAYER"]
        Q["API Response"]
        R["Frontend Dashboard"]
        S["Product Review Insights"]
        Q --> R --> S
    end

    C --> D
    G --> H
    L --> M
    L --> N
    L --> O
    P --> Q

    classDef input fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:2px
    classDef process fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:1.5px
    classDef model fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95,stroke-width:2px
    classDef output fill:#D1FAE5,stroke:#059669,color:#064E3B,stroke-width:1.5px
    classDef app fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:1.5px

    class A,B,C input
    class D,E,F,G process
    class H,I,J,K,L model
    class M,N,O,P output
    class Q,R,S app

    style INPUT fill:#EFF6FF,stroke:#93C5FD,stroke-width:2px
    style PREPROCESS fill:#F0F9FF,stroke:#7DD3FC,stroke-width:2px
    style MODEL fill:#F5F3FF,stroke:#C4B5FD,stroke-width:2px
    style OUTPUT fill:#ECFDF5,stroke:#6EE7B7,stroke-width:2px
    style APP fill:#FFFBEB,stroke:#FCD34D,stroke-width:2px
```

The deployment model uses the saved fine-tuned DistilBERT Seed 123 checkpoint. The inference pipeline generates a predicted category, confidence score, and class-wise probability distribution.

**Note:** The API and frontend layers represent the planned deployment architecture until their implementation is complete.

## Repository Structure


```text
ProductReviewLens-AI-Fresh/
│
├── data/
│   └── processed/
│       ├── train.csv
│       ├── validation.csv
│       └── frozen_test_set.csv
│
├── models/
│   ├── svm_baseline/
│   ├── basic_bilstm/
│   ├── attention_bilstm/
│   └── distilbert/
│       ├── seed_42/
│       ├── seed_123/
│       └── seed_2026/
│
├── results/
│   ├── svm_metrics.json
│   ├── basic_bilstm/
│   ├── attention_bilstm/
│   ├── distilbert/
│   └── final_evaluation/
│       ├── final_test_metrics.json
│       ├── final_test_predictions.csv
│       ├── classification_report.csv
│       ├── confusion_matrix.png
│       ├── all_test_errors.csv
│       ├── top_10_errors.csv
│       └── graphs/
│
├── experiment_log.csv
├── reproducibility.json
├── inference_demo.py
├── final_project_audit.csv
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation

Requirements: Python 3.10+ recommended.

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ProductReviewLens-AI-Fresh
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it:

**Windows:**

```powershell
.venv\Scripts\activate
```

**Linux/macOS:**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## Run Inference

The final deployment checkpoint is DistilBERT Seed 123.

After downloading and extracting the model files into:

```text
models/distilbert/seed_123/
```

Run:

```bash
python inference_demo.py
```

The inference function accepts review text and returns:

- Predicted category
- Prediction confidence
- Probability scores for all four categories

## Experimental Results and Reproducibility

The repository includes:

- Three-seed validation results.
- Saved training histories.
- Existing loss curves.
- Classification reports.
- Confusion matrix.
- Saved frozen-test predictions.
- Ten selected classification errors.
- Experiment log.
- Environment and reproducibility metadata.

See:

- `experiment_log.csv`
- `reproducibility.json`
- `results/`

Some original training hyperparameters and the exact original rerun command were not retained. They are explicitly marked as unavailable in the reproducibility metadata.

## Error Analysis

The final test evaluation produced 68 incorrect predictions out of 200 examples.

Manual analysis of selected errors identified challenges involving:

- Overlapping review categories.
- Ambiguous user feedback.
- Mixed feature and reliability complaints.
- Context-dependent meaning.
- Limitations of strict single-label classification.

These observations indicate opportunities for improving category definitions, annotation consistency, and model generalization.

## Limitations

- A substantial validation-to-test performance gap remains.
- The current classification system uses four predefined categories.
- Some reviews contain multiple issues that overlap across categories.
- The selected base Transformer is an uncased English model.
- The required controlled hyperparameter experiment was not completed.
- Separate Kazakh and Russian language performance analysis remains incomplete.
- The current results should not be interpreted as evidence of multilingual classification capability.

## Future Improvements

- Investigate the validation-to-test generalization gap.
- Improve dataset diversity and annotation consistency.
- Evaluate multilingual Transformer architectures.
- Conduct controlled hyperparameter experiments.
- Explore multi-label classification for reviews containing multiple issues.
- Develop a production-ready REST API using FastAPI.
- Build a web interface using Next.js.
- Add model monitoring and prediction logging.

## Technology Stack

- Python
- PyTorch
- Hugging Face Transformers
- Scikit-learn
- Pandas
- NumPy
- Matplotlib

Planned deployment technologies:

- FastAPI
- Next.js
- Docker

## Model Artifacts

The fine-tuned DistilBERT Seed 123 checkpoint is used for inference.

Large model weights are distributed separately from the source repository. Add the verified model download location here:

`[MODEL_DOWNLOAD_URL]`

Do not commit large model weights or private credentials directly to Git.

## AI Usage Disclosure

AI tools were used for selected development assistance, including explanation, debugging, code review, and documentation support. The project implementation, experiment results, and final technical decisions should be reviewed and understood by the project authors.

## License

Add the license approved for this project before public distribution.

## Acknowledgements

This project was developed as an academic deep learning project. Dataset sources, external pretrained models, and relevant research publications should be acknowledged in the final academic report.

---

**ProductReviewLens AI — From User Reviews to Structured Product Insights.**
