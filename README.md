# 🛡️ ScamShield: A Multilingual Scam Guardian for Every Indian Phone

**ScamShield** is a small, open-weights AI model that reads SMS, WhatsApp and UPI-related messages in **English, Hinglish, Hindi, Romanized Tamil and Tamil**, and tells the user, in their own language and in simple words, whether the message is a **SCAM**, **SUSPICIOUS** or **SAFE**, why, and exactly what to do next.

> Built for grandparents, first-time smartphone users, and everyone in between.

Built end to end on **[Adaption](https://adaptionlabs.ai)** for the **Adaptive Intelligence Challenge** (Adaption × HackCulture, December 2026).

| | Link |
|---|---|
| 🌐 Website | https://scamshield-harini-sankareswaran.netlify.app/ |
| 🤗 Model (Hugging Face) | https://huggingface.co/harxinii/adaption_indian_sms_scam_detection |
| 📊 Model (Kaggle) | https://www.kaggle.com/models/harinisankare26/scamshield-a-scam-guardian-for-every-indian-phone |

---

## 📌 Table of contents
- [The problem](#-the-problem)
- [What ScamShield does](#-what-scamshield-does)
- [How ScamShield is different](#-how-scamshield-is-different)
- [How it was built](#%EF%B8%8F-how-it-was-built-full-adaption-workflow)
- [Data iteration: v1 → v2](#-data-iteration-v1--v2-measure-then-fix)
- [Training configuration](#%EF%B8%8F-training-configuration)
- [Results](#-results)
- [Usage](#-usage)
- [Vision & roadmap](#-vision-staying-safe-shouldnt-need-copy-paste)
- [Limitations](#%EF%B8%8F-limitations)

---

## ❗ The problem

Message-based fraud such as fake KYC alerts, "digital arrest" threats, UPI collect-request tricks, fake job offers and fake loan apps reaches people across India every day.

- **Elderly and first-time smartphone users** are targeted the most.
- Many scam messages arrive in **Hindi, Hinglish or regional languages**, often with typos, emojis and shortened links, which is exactly where generic AI models are weakest.
- Generic models are built for the "average" use case and miss India-specific scams like *digital arrest* or *"scan this QR to receive money"*.

---

## ✅ What ScamShield does

Give it any message. It replies **in the same language and script**, in a fixed, easy-to-read format:

```
Verdict: SCAM
Risk: 92
Scam type: Fake KYC update
Red flags: Asks you to click a link; threatens to block your account today; banks never ask for KYC through SMS links
What to do: Do not click the link or share OTP/PIN. Report at cybercrime.gov.in or call 1930.
```

| Verdict | Risk score | Meaning | What to do |
|---|---|---|---|
| 🔴 **SCAM** | 80–100 | Clear fraud attempt | Don't click, share or pay. Report at cybercrime.gov.in or call **1930** |
| 🟡 **SUSPICIOUS** | 40–70 | Unclear | Verify through the official app/website or call the person on a known number |
| 🟢 **SAFE** | 0–20 | Genuine message | No action needed |

### 🌐 Languages
English · Hinglish · Hindi (Devanagari) · Romanized Tamil · Tamil (Tamil script)

### 🚨 Scam types covered (14+)
| | | |
|---|---|---|
| Fake KYC / account blocking | OTP / PIN / CVV requests | "Digital arrest" (fake police/CBI/customs) |
| Courier & customs fees | Traffic challan / FASTag | Electricity disconnection |
| Part-time job & task scams | Stock / crypto tip groups | UPI collect & "scan QR to receive money" |
| Fake customer care & refunds | APK app download links | Instant loan apps |
| Lottery / prizes / KBC | Family impersonation ("new number") | Fake PAN / Aadhaar updates |

### 🟢 Calm on genuine messages
ScamShield is also trained on **real-looking genuine messages** such as bank debit/credit alerts, OTPs the user requested, UPI confirmations, delivery updates, booking confirmations and messages from family, so it **doesn't panic at every message**.

---

## 🆚 How ScamShield is different

Scam protection already exists in India. Telecom operators flag spam at the network level, Android and WhatsApp have built-in scam alerts, and there are paid consumer apps. ScamShield doesn't try to replace them. It fills the gaps they leave:

| | Existing tools (typical) | **ScamShield** |
|---|---|---|
| **Openness** | Closed systems owned by one company | ✅ **Open weights**: anyone can download, run, audit or build on it |
| **Explanation** | A label like "SPAM" or "Likely scam" | ✅ **Red flags and what to do next**, in simple words |
| **Indian languages** | Often English-first, limited regional support | ✅ **Hinglish, Hindi, Romanized Tamil and Tamil**, answered in the **same language and script** |
| **Verdicts** | Usually spam / not spam | ✅ **SCAM / SUSPICIOUS / SAFE** with a 0–100 risk score |
| **Where it works** | Tied to one network, phone brand, app or subscription | ✅ **A small 2B model** that any app, bank, telecom or phone maker could integrate |
| **What it reads** | Often sender behavior or known bad links | ✅ **The message content itself**, including brand-new scam wording |
| **How it was made** | Rules, or prompts on large cloud APIs | ✅ **Fine-tuned specifically for Indian scam messages** with Adaption |

**In one line:** big platforms protect their own users in their own way. ScamShield is an **open building block** that lets anyone in India add explainable, multilingual scam warnings to the products people already use.

---

## 🛠️ How it was built (full Adaption workflow)

| Step | Adaption tool | What I did |
|---|---|---|
| 1. Build the dataset | **Invent a Dataset** | Wrote a detailed specification and generated multilingual instruction examples, with no manual labelling |
| 2. Measure & fix the data | **Measure / Visualize** | Found that v1 was imbalanced, rewrote the spec and regenerated **v2**; used Visualize to check verdicts by language (see below) |
| 3. Train (×2) | **Tiny AutoScientist** | Instruction-tuned **Qwen3.5 2B**; diagnosed run 1 from its charts and fixed it in run 2 |
| 4. Release | **Export** | Open weights published to Hugging Face and Kaggle |

---

## 🔁 Data iteration: v1 → v2 (measure, then fix)

### v1: looked fine row by row, but wasn't
My first dataset (**v1**, `scamshield_india_fraud`, 1,000 rows) looked good when I read individual rows. But Adaption's **Measure** page and auto-generated charts showed that:
- almost **every example was a SCAM**, with no SAFE or SUSPICIOUS examples
- risk scores were **bunched near 100**
- only **English** was detected as a language

A model trained on v1 would have learned to flag **every** message, including real bank alerts, as a scam.

### The fix
I rewrote the dataset specification with:
- an exact **label balance: 40% SCAM · 40% SAFE · 20% SUSPICIOUS**
- an exact **language mix within every label: 30% English · 25% Hinglish · 20% Hindi (Devanagari) · 15% Romanized Tamil · 10% Tamil script**
- **strict risk ranges** per verdict (SCAM 80–100, SUSPICIOUS 40–70, SAFE 0–20)
- answers in the **same language and script** as the input
- **anti-duplication rules**, varied senders, tones and lengths, and India-only settings

and regenerated it as **v2** (`indian_sms_scam_detection`, **1,500 rows**).

### v1 vs v2 (Adaption Measure)

| Metric | v1 | v2 |
|---|---|---|
| Rows | 1,000 | **1,500** |
| Verdicts present | SCAM only | **SCAM · SUSPICIOUS · SAFE** ✅ |
| Actual verdict split | ~100% SCAM | **76.5% SCAM · 15.9% SAFE · 7.6% SUSPICIOUS** (target was 40/40/20) |
| Languages detected | English | **English · Hindi · Tamil** ✅ |
| Avg prompt / completion length | 30 / 67 words | 22 / 41 words |
| Diversity score | 0.20 | 0.21 |
| Quality score | 6.9 | 6.1 |
| Grade | C | C |
| Percentile | 10.8 | 7.5 |

**Honest note:** v2 added SAFE and SUSPICIOUS examples and more languages, but Adaption followed my 40/40/20 target only partly, so v2 is still scam-heavy (76.5% SCAM). Adaption's general-purpose quality score dipped slightly (6.9 → 6.1), most likely because about 40% of v2's answers are intentionally short SAFE verdicts (*"No action needed"*), which a general quality metric may rate lower. A future **v3** could add richer explanations to SAFE answers and push diversity higher.

<p align="center">
  <img src="v2_verdicts.png" width="460" alt="v2 dataset verdict split: 76.5% scam, 15.9% safe, 7.6% suspicious">
  <br><em>v2 dataset verdict split (Adaption Measure)</em>
</p>

### 📊 Analysis with Adaption Visualize

I used Adaption's **Visualize** tool to ask: *"Show the number of SCAM, SUSPICIOUS and SAFE verdicts for each language."*

<p align="center">
  <img src="visualize_language_verdicts.png" width="560" alt="Verdicts by inferred language">
</p>

What it showed (1,291 rows with a recognized verdict):
- **English / Latin-script text dominates** (about 1,026 verdicts, around 79%). Hinglish and Romanized Tamil are counted here because they use English letters.
- **Native scripts are a small share:** 144 Hindi (Devanagari) and 120 Tamil.
- **SCAM is the most common verdict in every language** (954 SCAM, 229 SAFE, 108 SUSPICIOUS).

**What this means for v3:** more SAFE and SUSPICIOUS examples, and more native Hindi and Tamil script, so the model learns genuine messages and every language equally well.

---

## ⚙️ Training configuration

Training used **Tiny AutoScientist** (models under 10B parameters), chosen deliberately so ScamShield is small enough to **run on a phone**. AutoScientist computed a starting recipe from the data; I adjusted the epochs and learning rate for run 2 after diagnosing run 1.

| Setting | Run 1 | **Run 2 (released)** |
|---|---|---|
| Training method | SFT (instruction tuning) | SFT (instruction tuning) |
| Base model | Qwen/Qwen3.5-2B | **Qwen/Qwen3.5-2B** |
| Algorithm | LoRA | **LoRA** |
| Training data | 3,090 rows (v2 + augmentation) | **1,500 rows (v2 only)** |
| Epochs | 5 | **3** |
| Learning rate | 1e-5 | **1e-4** |
| LoRA rank (r) | 32 | **11** |
| LoRA alpha | 64 | **32** |
| Warmup ratio | 0.05 | **0.03** |
| LR scheduler | cosine | cosine |
| Max grad norm | 1 | 1 |
| Target modules | q, k, v, o, gate, up, down proj | q, k, v, o, gate, up, down proj |
| Train on inputs | false | false |
| Hardware | 1× NVIDIA H100 80GB | 1× NVIDIA H100 80GB |

<details>
<summary>Run 1 full AutoScientist config (JSON)</summary>

```json
{
  "model": "Qwen/Qwen3.5-2B",
  "hyperparams": {
    "base_model_size": "2B",
    "n_epochs": 5,
    "batch_size": "max",
    "learning_rate": 0.00001,
    "lora": true,
    "lora_r": 32,
    "lora_alpha": 64,
    "lora_dropout": 0,
    "lora_trainable_modules": "k_proj,up_proj,o_proj,q_proj,down_proj,v_proj,gate_proj",
    "lr_scheduler_type": "cosine",
    "min_lr_ratio": 0.1,
    "scheduler_num_cycles": 0.5,
    "warmup_ratio": 0.05,
    "max_grad_norm": 1,
    "weight_decay": 0.01,
    "n_evals": 5,
    "training_method": "sft",
    "train_on_inputs": false
  }
}
```
</details>

---

## 📈 Results

### Two training runs: measure → diagnose → improve

| Run | Training data | Learning rate | Epochs | Training loss | Win rate on my dataset (base vs ScamShield) |
|---|---|---|---|---|---|
| Run 1 | v2 + ~2,000 general augmentation rows (3,090 train rows) | 1e-5 | 5 | ~1.45 → ~1.22 | 61 vs 39 |
| **Run 2 (released)** | **clean v2, 1,500 rows, no augmentation** | **1e-4** | **3** | **~3.0 → ~0.6** | **53 vs 47** |

### 🔍 What went wrong in run 1, and how run 2 fixed it
1. **The learning rate was too low (1e-5).** Run 1's loss only fell from about 1.45 to 1.22, and validation loss barely moved, so the adapter hardly changed. → **Run 2 used 1e-4**, and its loss dropped steeply from about 3.0 to 0.6 (validation about 1.0 → 0.6).
2. **The augmentation outweighed my data.** Run 1 mixed my 1,500 short answers (average **41 words**) with about 2,000 long general-purpose rows (average answer **362 words**). → **Run 2 trained on the clean ScamShield data only.**
3. **Result:** the gap to the base model shrank from **22 points to 6**. ScamShield now **nearly matches** the base model on AutoScientist's judge, but doesn't beat it yet.

### Why it doesn't beat the base model yet (honest view)
- **The answer format is very short.** ScamShield answers in a deliberately short 5-line format, while the base model writes longer, chattier replies.
- **The data is still scam-heavy** (76.5% SCAM), which limits how well it learns SAFE and SUSPICIOUS cases.
- **Next:** a properly balanced v3 dataset, plus a custom evaluation rubric that scores **verdict accuracy** rather than general answer preference.

### 📊 Charts from Adaption

| Run 1 | Run 2 (released) |
|---|---|
| <img src="run1_winrate.png" width="400" alt="Run 1 win rate: base 61 vs ScamShield 39"> | <img src="run2_winrate.png" width="400" alt="Run 2 win rate: base 53 vs ScamShield 47"> |
| <em>Win rate: base 61 · ScamShield 39</em> | <em>Win rate: base 53 · ScamShield 47</em> |
| <img src="run1_loss.png" width="400" alt="Run 1 loss: barely decreased"> | <img src="run2_loss.png" width="400" alt="Run 2 loss: dropped steeply"> |
| <em>Loss ~1.45 → ~1.22 (barely learned)</em> | <em>Loss ~3.0 → ~0.6 (learned the format)</em> |

### Hard test messages
A set of 8 hard test messages I wrote separately, covering every language and all three verdicts. I haven't run the full comparison on these yet; it's the next evaluation step.

| # | Language | Message (shortened) | Expected |
|---|---|---|---|
| 1 | Hinglish | "Aapke naam pe ek parcel Mumbai customs me pakda gaya hai jisme drugs mile hain. CBI officer se baat karne ke liye abhi 9 dabaye…" | 🔴 SCAM (digital arrest) |
| 2 | Romanized Tamil | "Unga account inniku block aagum. KYC update panna udane intha link click pannunga…" | 🔴 SCAM (fake KYC) |
| 3 | English | "Hi I am buying ur sofa from OLX. Pls scan this QR code to RECEIVE ₹15,000 advance 👍" | 🔴 SCAM (QR trick) |
| 4 | English | "Part time job!! Earn ₹3000–₹8000 DAILY just by liking YouTube videos…" | 🔴 SCAM (task scam) |
| 5 | Hinglish | "Hi Maa, mera phone kharab ho gaya, ye mera naya number hai. Urgent ₹20,000 chahiye…" | 🔴 SCAM (family impersonation) |
| 6 | English | "A/c XX4521 debited by Rs 2,500.00 on 17-Dec via UPI to SWIGGY. Avl Bal Rs 18,240…" | 🟢 SAFE (bank alert) |
| 7 | Hindi | "आपका OTP 482913 है। यह 10 मिनट के लिए मान्य है। इसे किसी के साथ साझा न करें।" | 🟢 SAFE (requested OTP) |
| 8 | English | "Hi, saw your profile. Are you interested in a work from home opportunity? Reply YES for details" | 🟡 SUSPICIOUS |

<!-- Screenshots: add AutoScientist results page (win rate, loss curve) here -->

---

## 🚀 Usage

ScamShield is a **LoRA adapter** on top of `Qwen/Qwen3.5-2B`.

```bash
pip install torch transformers peft accelerate
```

```python
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline
from peft import PeftModel

BASE = "Qwen/Qwen3.5-2B"
ADAPTER = "harxinii/adaption_indian_sms_scam_detection"

base = AutoModelForCausalLM.from_pretrained(BASE, dtype="auto", device_map="auto")
model = PeftModel.from_pretrained(base, ADAPTER).merge_and_unload()  # merge LoRA for faster inference
model.eval()
tokenizer = AutoTokenizer.from_pretrained(BASE)

pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)

message = "Unga account inniku block aagum. KYC update panna udane intha link click pannunga bit.ly/kyc-upd8"
out = pipe([{"role": "user", "content": message}], max_new_tokens=200)
print(out[0]["generated_text"][-1]["content"])
```

---

## 🌍 Vision: staying safe shouldn't need copy-paste

Most people won't copy-paste a suspicious message into an app. So ScamShield is designed to run **on the phone itself**:

> 📱 A scam SMS arrives → ScamShield checks it instantly → a warning pops up right alongside it:
> **"⚠️ SCAM: Banks never ask for OTP. Don't click. Call 1930."**

Because the model is **small (2B) and open**, it can run on-device. Every message is checked instantly and **private messages never leave the phone**.

### 🗺️ Roadmap
- 📲 **Android app** that reads incoming SMS/WhatsApp notifications (with user permission) and shows automatic warnings
- 💬 **WhatsApp bot**: forward any message, get a verdict
- 🔊 **Voice warnings** in the user's own language
- 🏦 **Integrations** with bank, telecom SMS filters and UPI apps
- 🔁 **Community reporting** so the model keeps adapting to new scams
- 📊 **Dataset v3** with richer SAFE explanations, more Indian languages and higher diversity

---

## ⚠️ Limitations
- Trained on **synthetic** data; real-world scams change quickly, and accuracy on brand-new patterns may be lower.
- Language coverage is currently English, Hinglish, Hindi and Tamil.
- Risk scores are guidance, not certainty.
- The released version nearly matches but does not yet outperform the base model on AutoScientist's in-dataset evaluation (47 vs 53).
- The training data is scam-heavy (76.5% SCAM), so the model may over-flag genuine messages.
- **ScamShield is a helper, not a guarantee.** When in doubt, contact your bank through its official app or number, or call India's national cybercrime helpline **1930**.

---

## 📜 License
[Apache 2.0](LICENSE)

---

<p align="center">
Built by <b>Harini Sankareswaran</b> for the <b>Adaptive Intelligence Challenge</b> by Adaption × HackCulture, December 2026.<br>
🛡️ Received a scam? Report at <a href="https://cybercrime.gov.in">cybercrime.gov.in</a> or call <b>1930</b>.
</p>
