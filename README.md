# ProductReviewLens AI
### AI-Powered Product Review Classification Using Deep Learning

ProductReviewLens AI is a machine learning project that automatically classifies application reviews into meaningful product-related categories using Natural Language Processing (NLP) and deep learning.

The project investigates traditional machine learning and neural network approaches, including TF-IDF with SVM, BiLSTM, Attention-BiLSTM, and fine-tuned DistilBERT.

The final application is designed to support structured analysis of user feedback and help identify product quality, usability, pricing, and reliability concerns.

**Author:** [Md Sha Niamatullah](https://github.com/ns-niam)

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

The selected Seed 123 checkpoint metrics are stored in
`models/distilbert/seed_123/metrics.json`. An SVM metrics file is not included
in the current repository structure.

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

- `data/raw/AI_App_Review_Raw_Data.csv`
- `data/processed/AI_App_Review_Model_Input.csv`
- `data/processed/AI_App_Review_Labels.csv`
- `data/evaluation/AI_App_Review_Test_Set.csv`
- `data/evaluation/AI_App_Review_Predictions_Template.csv`
- `data/reference/AI_App_Review_Final_Test_Set_vFinal.xlsx`
- `data/ProductReviewLens_Test_Set_200.csv`

The frozen test set should remain unchanged to preserve evaluation integrity.


## Project Architecture

The following architecture illustrates the end-to-end review classification pipeline, from user input and text preprocessing to Transformer-based inference and structured prediction output.

```mermaid
flowchart TB

    subgraph INPUT["01 | INPUT LAYER"]
        A["User Review Text"]
        C["Review Input Interface"]
        A --> C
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

    class A,C input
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

The implemented FastAPI backend loads the saved fine-tuned DistilBERT Seed 123
checkpoint for inference. The Next.js frontend sends single and batch
predictions through a same-origin server proxy and displays the returned
category, confidence, and class probabilities. The inference pipeline does not
train or update model weights.

## Repository Structure


```text
ProductReviewLens-AI/
├── .github/workflows/ci.yml
├── artifacts/previous-version/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── data/
│   ├── evaluation/
│   ├── processed/
│   ├── raw/
│   └── reference/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── .env.local.example
├── models/distilbert/seed_123/
├── notebooks/
├── .gitattributes
├── .gitignore
├── LICENSE
└── README.md
```

## Installation

Requirements:

- Python 3.11 or newer
- Node.js 20.9 or newer
- Git LFS for downloading model weights
- The checkpoint under `models/distilbert/seed_123/`

Clone the repository:

```bash
git clone https://github.com/ns-niam/ProductReviewLens-AI.git
cd ProductReviewLens-AI
git lfs install
git lfs pull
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

Install backend dependencies:

```bash
python -m pip install -r backend/requirements.txt
```

To customize backend settings, copy `backend/.env.example` to `.env` in the
repository root. For the frontend, copy `frontend/.env.local.example` to
`frontend/.env.local`. These files are optional for local defaults. Use
`Copy-Item` instead of `cp` in PowerShell.

Install frontend dependencies:

```bash
cd frontend
npm ci
```

## Run the Application

Start the backend from the repository root:

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000
```

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Open `http://localhost:3000`. The backend API documentation is available at
`http://localhost:8000/docs`.

The API endpoints are:

- `GET /` — API information.
- `GET /health` — model readiness, device, and label order.
- `POST /api/v1/predict` — classify one review.
- `POST /api/v1/predict/batch` — classify up to 32 reviews.

Example single-review request:

```bash
curl -X POST http://localhost:8000/api/v1/predict \
  -H "Content-Type: application/json" \
  -d '{"text":"The app crashes whenever I try to open my saved reviews."}'
```

Example batch request:

```bash
curl -X POST http://localhost:8000/api/v1/predict/batch \
  -H "Content-Type: application/json" \
  -d '{"reviews":["The app is easy to navigate.","The subscription is too expensive."]}'
```

Successful prediction responses contain the category, confidence, and
probabilities for all four categories. Invalid or empty input returns HTTP
422; a prediction request made before the model is ready returns HTTP 503.

Dashboard statistics and charts use successful prediction history saved in
the current browser. They are not server-wide analytics.

## Tests and CI

Run backend tests from the repository root:

```bash
cd backend
python -m pytest -q tests
```

Build the frontend from the repository root:

```bash
npm ci --prefix frontend
npm run build --prefix frontend
```

The workflow at `.github/workflows/ci.yml` runs backend tests and builds the
frontend on pushes to `main` and pull requests targeting `main`. It performs
CI checks only; it does not deploy the application.

## Docker

Build the CPU inference image from the repository root:

```bash
docker build -f backend/Dockerfile -t productreviewlens-api .
```

Run it with:

```bash
docker run --rm -p 8000:8000 productreviewlens-api
```

## Experimental Results and Reproducibility

The selected DistilBERT Seed 123 checkpoint directory contains model
configuration, tokenizer files, weights, saved metrics, training history, and
validation predictions. The experiment notebook is
`notebooks/ProductReviewLens_AI_Experiments.ipynb`.

Separate experiment logs, reproducibility metadata, and several detailed
result files referenced in earlier project notes are not present in the
current repository tree.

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
- Add model monitoring and prediction logging.
- Add a hosted deployment after selecting and configuring a hosting provider.

## Technology Stack

- Python
- PyTorch
- Hugging Face Transformers
- Scikit-learn
- Pandas
- NumPy
- Matplotlib
- FastAPI
- Pydantic
- Next.js
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React
- Docker
- GitHub Actions

## Model Artifacts

The fine-tuned DistilBERT Seed 123 checkpoint is used for inference and is
stored in `models/distilbert/seed_123/`. Large model weights and the deployment
archive are tracked with Git LFS, as configured in `.gitattributes`.

To fetch LFS content after cloning, run `git lfs install` and `git lfs pull`.
Do not commit `.env` files or private credentials.

## AI Usage Disclosure

AI tools were used for selected development assistance, including explanation, debugging, code review, and documentation support. The project implementation, experiment results, and final technical decisions should be reviewed and understood by the project authors.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE).

## Acknowledgements

This project was developed as an academic deep learning project. The current
repository does not record the original dataset source URL or the exact
pretrained checkpoint citation. Add those citations from the original project
records before redistribution or academic publication; do not infer them from
the saved model files.

---

**ProductReviewLens AI — From User Reviews to Structured Product Insights.**
