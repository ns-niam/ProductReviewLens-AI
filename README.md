# ProductReviewLens-AI

**A deep-learning study of product-review classification**

ProductReviewLens-AI explores whether a Bidirectional LSTM or a fine-tuned multilingual BERT model is more effective at classifying reviews of AI assistant apps. The project uses four manually defined categories and compares the models using accuracy, Macro-F1, and weighted F1.

> **Project type:** CSCI1409 Deep Learning final project
> **Author:** Md Sha Niamatullah

## Contents

- [Project overview](#project-overview)
- [Repository layout](#repository-layout)
- [Data files](#data-files)
- [Models and training setup](#models-and-training-setup)
- [Reported results](#reported-results)
- [Running the notebook](#running-the-notebook)
- [Limitations and reproducibility](#limitations-and-reproducibility)
- [Next steps](#next-steps)
- [License and AI use](#license-and-ai-use)

## Project overview

Customer reviews can discuss several aspects of an app. This project treats each review as a single-label text-classification example and assigns it to the category that best describes its main point.

| Category | What it covers |
|---|---|
| **Response Quality** | Accuracy, relevance, clarity, usefulness, and instruction-following in AI responses |
| **Technical Reliability** | Operational failures such as crashes, errors, failed uploads, connectivity, or login problems |
| **App Features & Usability** | App features, interface, navigation, workflow, and feature requests |
| **Pricing & Access** | Prices, subscriptions, free-versus-paid access, quotas, and rate limits |

The checked-in evaluation CSV contains 112 labeled reviews:

| Category | Reviews |
|---|---:|
| Response Quality | 34 |
| Pricing & Access | 29 |
| App Features & Usability | 25 |
| Technical Reliability | 24 |

## Repository layout

```text
.
├── data/
│   ├── evaluation/       # Labeled evaluation set and prediction template
│   ├── processed/        # Model text input and label mapping
│   ├── raw/              # Collected review data
│   └── reference/        # Workbook with raw data, test set, and category guide
├── notebooks/
│   └── ProductReviewLens_AI_Experiments.ipynb
├── LICENSE
└── README.md
```

## Data files

| File | Description |
|---|---|
| [`data/raw/AI_App_Review_Raw_Data.csv`](data/raw/AI_App_Review_Raw_Data.csv) | Raw review records, including review text and source metadata (118 rows) |
| [`data/processed/AI_App_Review_Model_Input.csv`](data/processed/AI_App_Review_Model_Input.csv) | Review IDs and text prepared as model input (112 rows) |
| [`data/processed/AI_App_Review_Labels.csv`](data/processed/AI_App_Review_Labels.csv) | Review IDs paired with manually assigned categories (112 rows) |
| [`data/evaluation/AI_App_Review_Test_Set.csv`](data/evaluation/AI_App_Review_Test_Set.csv) | Labeled evaluation records with review and source fields (112 rows) |
| [`data/evaluation/AI_App_Review_Predictions_Template.csv`](data/evaluation/AI_App_Review_Predictions_Template.csv) | Template for recording predictions from each model and seed |
| [`data/reference/AI_App_Review_Final_Test_Set_vFinal.xlsx`](data/reference/AI_App_Review_Final_Test_Set_vFinal.xlsx) | Reference workbook containing `Raw Data`, `Test Set`, and `Category Guide` sheets |

Review-source URLs are retained in the raw data and workbook. The repository's [MIT License](LICENSE) covers the project's code and documentation; third-party review content remains subject to its source terms.

## Models and training setup

### Bidirectional LSTM baseline

- Vocabulary size: 20,000
- Maximum sequence length: 128 tokens
- Embedding dimension: 128
- Bidirectional LSTM hidden dimension: 128
- Dropout: 0.3
- Optimizer: AdamW, learning rate `1e-3`
- Batch size: 64
- Epochs: 15
- Loss: class-weighted cross-entropy

### Fine-tuned multilingual BERT

- Pretrained checkpoint: `bert-base-multilingual-cased`
- Maximum sequence length: 128 tokens
- Four-class classification head; all model parameters fine-tuned
- Optimizer: AdamW, learning rate `2e-5`
- Batch size: 16
- Epochs: 4
- Loss: class-weighted cross-entropy

The reported comparison used random seeds `42`, `123`, and `2026`. The notebook records a Google Colab run with an NVIDIA Tesla T4 GPU.

## Reported results

The following mean and standard deviation values are transcribed from the notebook's saved final-comparison output:

| Metric | LSTM baseline | Fine-tuned mBERT |
|---|---:|---:|
| Accuracy | 0.3571 ± 0.0585 | **0.5060 ± 0.0186** |
| Macro-F1 | 0.3215 ± 0.0769 | **0.4495 ± 0.0150** |
| Weighted F1 | 0.3362 ± 0.0732 | **0.4803 ± 0.0099** |

Across the three seeds, mBERT's mean Macro-F1 was 0.1280 higher than the LSTM baseline. These figures are the notebook's recorded results, not a claim that the evaluation can be reproduced directly from the files currently checked in; see [Limitations and reproducibility](#limitations-and-reproducibility).

The notebook also includes a supplementary oversampling experiment. It is not part of the model comparison above; its seed-2026 run was recorded as incomplete.

## Running the notebook

The experiment notebook is designed for Google Colab and contains exploratory data preparation, annotation, and model experiments.

1. Open [`notebooks/ProductReviewLens_AI_Experiments.ipynb`](notebooks/ProductReviewLens_AI_Experiments.ipynb) in Google Colab.
2. Select a GPU runtime. The recorded experiments used a Tesla T4.
3. Run the setup cells and provide the requested CSV files from the `data/` folders when Colab's upload dialog appears.
4. Follow the relevant data-preparation and final training/evaluation cells. The notebook also contains exploratory and optional Kaggle-related cells; Kaggle steps require separately configured credentials.
5. The notebook writes its generated experiment files and plots under `/content/ProductReviewLens/submission_colab` in the Colab runtime. Those generated artifacts are not checked into this repository.

The notebook is an experiment log rather than a single-command application. Its final training cells depend on intermediate training data and model checkpoints created during the Colab workflow; these large intermediate files are not included in the repository.

## Limitations and reproducibility

- The labeled evaluation set is small (112 reviews), so the reported scores should be interpreted cautiously.
- The notebook's final evaluation reads `/content/AI_App_Review_Test_Set_Final.csv`. That exact file is not included in the repository.
- The checked-in `data/evaluation/AI_App_Review_Test_Set.csv` has a different per-class distribution from the supports shown in the notebook's saved classification reports. Therefore, the historical result table above should not be presented as a fresh evaluation on the checked-in CSV.
- Weakly supervised training labels may contain noise, and the recorded results show that generalization remains challenging.
- The notebook depends on Colab state, generated intermediate datasets, and checkpoints. Reproducing the exact numbers requires restoring and verifying the original final test CSV and training artifacts, or rerunning the full workflow with a clearly documented dataset.

## Next steps

- Restore or regenerate the exact final evaluation CSV and record its provenance.
- Re-run both models against the same verified test set.
- Expand the manually labeled dataset and inspect class-specific errors.
- Improve the quality and traceability of the weakly supervised training data.
- Package a clean, pinned environment and separate final experiments from exploratory notebook history.

## License and AI use

The project is distributed under the [MIT License](LICENSE). Chat-based AI tools were used to assist with concept explanations, debugging, and written-content review. The author reviewed the work and is responsible for the implementation, experiments, and reported results.
