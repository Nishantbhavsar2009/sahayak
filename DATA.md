# Data sources and licences

Raw files are not committed (`data/raw/` is git-ignored). Download them with the commands below.

| Dataset | What it is | Licence | How Sahayak uses it |
|---|---|---|---|
| **UCI SMS Spam Collection** — Almeida, T. & Hidalgo, J. (2011), UCI Machine Learning Repository, [doi:10.24432/C5CC84](https://doi.org/10.24432/C5CC84) | 5,574 English SMS labelled ham/spam (UK/Singapore, 2011, mostly promotions) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Training the model ("spam" → scam-like) |
| **Ridham115/indian-scam-sms-synthetic-audited** — [Hugging Face](https://huggingface.co/datasets/Ridham115/indian-scam-sms-synthetic-audited) | 1,580 LLM-written Indian scam messages and genuine look-alikes in English, Hindi, Hinglish and 4 other code-mixed styles, label-audited | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Training the model; leave-one-topic-out validation; development check for the rules. **Synthetic** — its own card says not to use it for real-world accuracy |
| **karanverma19/Indian_Multilingual_Scam_Message_Dataset** — [Hugging Face](https://huggingface.co/datasets/karanverma19/Indian_Multilingual_Scam_Message_Dataset) | 120 Hindi / Hinglish / English scam vs legit messages | Apache-2.0 (as stated on the dataset page) | **Test only.** Never used for training or tuning |
| `data/test/handwritten_60.jsonl` | 60 messages written by the Sahayak team (drafted with Claude Code), 7 Dec 2026 | MIT (this repo) | **Frozen test only** (see EVALUATION.md) |
| `src/samples.js` | 10 practice messages for the demo, written by the team | MIT (this repo) | Example buttons in the app; not used in any metric |

No message in this repository is a real message sent to a real person. Phone numbers, links and reference numbers are made up.

## OCR language data

| Package | Licence | Use |
|---|---|---|
| `@tesseract.js-data/eng`, `@tesseract.js-data/hin` 1.0.0 (Tesseract `4.0.0_best_int` traineddata; upstream tessdata is Apache-2.0) | MIT (npm package) | English + Hindi text recognition for screenshots, served from this site |

## Download

```bash
mkdir -p data/raw/uci data/raw/ridham data/raw/karan
curl -L -o data/raw/uci/sms.zip https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip && (cd data/raw/uci && unzip -o sms.zip)
curl -L -o data/raw/ridham/synthetic_audited.csv https://huggingface.co/datasets/Ridham115/indian-scam-sms-synthetic-audited/resolve/main/data/synthetic_audited.csv
curl -L -o data/raw/karan/data.csv https://huggingface.co/datasets/karanverma19/Indian_Multilingual_Scam_Message_Dataset/resolve/main/ultra_premium_scam_dataset.csv
```
