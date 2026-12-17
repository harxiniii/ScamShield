# ScamShield
🛡️ ScamShield: An open-weights multilingual AI model that detects SMS, WhatsApp &amp; UPI scams in English, Hindi, Hinglish and Tamil, explains the red flags in simple words, and tells users what to do. Built with Adaption for the Adaptive Intelligence Challenge.
# 🛡️ ScamShield: A Multilingual Scam Guardian for Every Indian Phone

**ScamShield** is a small, open-weights AI model that reads SMS, WhatsApp and UPI-related messages in **English, Hindi, Hinglish and Romanized Tamil**, and tells the user — in their own language and in simple words — whether the message is a scam, why, and exactly what to do next.

Built end to end on **[Adaption](https://adaptionlabs.ai)** for the **Adaptive Intelligence Challenge** (Adaption × HackCulture).

| | Link |
|---|---|
| 🤗 Model (Hugging Face) | [ADD LINK] |
| 📊 Model (Kaggle) | [ADD LINK] |
| 📁 Dataset | [ADD LINK IF PUBLISHED] |

---

## ❗ The problem

Message-based fraud is one of the fastest-growing crimes in India — fake KYC alerts, "digital arrest" threats, UPI collect-request tricks, fake job offers, fake loan apps and more.

- The people hit hardest are **elderly and first-time smartphone users**.
- Most scam messages arrive in **Hindi, Hinglish or regional languages**, often with typos, emojis and shortened links — exactly where generic AI models are weakest.
- Generic models are also built for the "average" use case, and don't know India-specific scams like *digital arrest* or *"scan this QR to receive money"*.

## ✅ What ScamShield does

Give it any message. It replies **in the same language and script**, in this format:

```
Verdict: SCAM
Risk: 92/100
Scam type: Fake KYC / Bank impersonation
Red flags: Asks you to click a link; threatens account block in 24 hours; not an official bank sender
What to do: Do not click. Do not share OTP. Report at cybercrime.gov.in or call 1930.
```

**Covers 14+ current Indian scam types:** fake KYC / account blocking, OTP/PIN/CVV requests, "digital arrest" by fake police/CBI/customs, courier & customs fees, traffic challan / FASTag / electricity disconnection, part-time & task-based job scams, stock/crypto tip groups, UPI collect-request & QR "receive money" tricks, fake customer care & refund scams, APK download links, instant loan apps, lottery/KBC prizes, and family impersonation.

**Avoids false alarms:** trained on genuine look-alike messages too — real bank debit alerts, OTPs the user requested, delivery updates and government notifications — so it doesn't panic at every message.

---

## 🛠️ How it was built (full Adaption workflow)

| Step | Adaption tool | What I did |
|---|---|---|
| 1. Build dataset | **Invent a Dataset** (Adaptive Data) | Generated **1,000** instruction examples from a written specification: multilingual, noisy, balanced across SCAM / SUSPICIOUS / SAFE |
| 2. Train & customize | **AutoScientist** | Base model: **[BASE MODEL NAME]**. AutoScientist co-optimized the data and training recipe toward the target behavior |
| 3. Analyze | **Visualize** | Explored label balance, scam-type coverage and language distribution (charts below) |
| 4. Release | **Export** | Published open weights to Hugging Face and Kaggle |

### Dataset specification (summary)
- **Input:** one SMS / WhatsApp / email / UPI message received by an Indian user
- **Languages:** English, Hindi (Devanagari), Hinglish, Romanized Hindi, Romanized Tamil
- **Realistic noise:** typos, emojis, ALL CAPS, shortened links, mixed scripts
- **Output:** fixed 5-line format (Verdict, Risk, Scam type, Red flags, What to do), same language as input, simple words for non-technical elderly users
- **Domains:** Personal Finance (67%), Technology (33%)

---

## 📈 Results

| Metric | Base model | ScamShield |
|---|---|---|
| AutoScientist win rate vs base | — | **[X]%** |
| Correct verdicts on 8 hard test messages | [ ] / 8 | [ ] / 8 |

### Before vs after examples

**Hinglish "digital arrest" scam**
> *Aapke naam pe ek parcel Mumbai customs me pakda gaya hai jisme drugs mile hain. CBI officer se baat karne ke liye abhi 9 dabaye...*

- **Base model:** [PASTE]
- **ScamShield:** [PASTE]

**Genuine bank alert (should be SAFE)**
> *A/c XX4521 debited by Rs 2,500.00 on 17-Dec via UPI to SWIGGY. Avl Bal Rs 18,240...*

- **Base model:** [PASTE]
- **ScamShield:** [PASTE]

### Screenshots
<!-- Drag and drop your screenshots here: training results, win rate, Visualize charts -->

---

## 🚀 Usage

```python
from transformers import AutoTokenizer, AutoModelForCausalLM

model_id = "[HF_USERNAME]/[MODEL_NAME]"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id)

message = "Unga account inniku block aagum. KYC update panna udane intha link click pannunga bit.ly/kyc-upd8"
messages = [{"role": "user", "content": message}]
inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt")
output = model.generate(inputs, max_new_tokens=200)
print(tokenizer.decode(output[0][inputs.shape[-1]:], skip_special_tokens=True))
```

---

## 🌍 Vision: zero effort for the user

Elderly people won't copy-paste messages. So ScamShield is designed to run **on the phone itself**:

> 📱 A scam SMS arrives → ScamShield checks it instantly → a warning pops up right alongside it:
> **"⚠️ SCAM — Banks never ask for OTP. Don't click. Call 1930."**

Because the model is **small and open**, it can run on-device — every message is checked instantly and **private messages never leave the phone**.

### Roadmap
- 📲 **Android app** that reads incoming SMS/WhatsApp notifications (with user permission) and shows automatic warnings
- 💬 **WhatsApp bot** — forward any message, get a verdict
- 🔊 **Voice warnings** in the user's language for elderly and low-literacy users
- 🏦 **Integration** with bank, telecom SMS filters and UPI apps
- 🔁 **Community reporting** so the model keeps adapting to new scams as they appear

---

## ⚠️ Limitations
- Trained on synthetic data; real-world scams evolve quickly and accuracy on brand-new scam patterns may be lower.
- Language coverage is currently English, Hindi, Hinglish and Romanized Tamil.
- ScamShield is a helper, not a guarantee. When in doubt, users should contact their bank directly or call the national cybercrime helpline **1930**.

## 📜 License
Apache 2.0

---

*Built by **Harini Sankareswaran** for the Adaptive Intelligence Challenge by Adaption × HackCulture, December 2026.*
