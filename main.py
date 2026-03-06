import base64
import io
import traceback

from flask import Flask, render_template, request, jsonify, redirect, send_file
from PIL import Image
import torch
from transformers import AutoImageProcessor, AutoModelForImageClassification

# ---------------- 基本配置 ----------------

app = Flask(__name__)

MODEL_PATH = "/Users/gracezhang/Desktop/omitv-main/trainers/image-classify-huggingface/ghost_runs/checkpoint-60"  # 你的 fine-tune 模型路径

print("🧭 Loading model from:", MODEL_PATH)

print("🧠 Loading model + processor...")
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
processor = AutoImageProcessor.from_pretrained(MODEL_PATH)
model = AutoModelForImageClassification.from_pretrained(MODEL_PATH).to(DEVICE)
model.eval()
id2label = getattr(model.config, "id2label", None) or {}

# 这个函数的返回格式与 transformers pipeline 一致：[{"label": str, "score": float}]
def ghost_detector(image: Image.Image):
    inputs = processor(images=image, return_tensors="pt")
    inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.softmax(outputs.logits, dim=-1)[0]
        score, idx = torch.max(probs, dim=-1)
    label = id2label.get(int(idx), str(int(idx)))
    return [{"label": label, "score": float(score)}]

@app.route("/")
def landing():
    return render_template("landing.html")

@app.route("/lobby")
def lobby():
    return render_template("onboarding_preview.html")

@app.route("/index")
def index():
    target = "/lobby"
    if request.query_string:
        target = f"{target}?{request.query_string.decode('utf-8', errors='ignore')}"
    return redirect(target, code=302)

@app.route("/app")
def app_main():
    return render_template("index.html")

@app.route("/onboarding-preview")
def onboarding_preview():
    target = "/lobby"
    if request.query_string:
        target = f"{target}?{request.query_string.decode('utf-8', errors='ignore')}"
    return redirect(target, code=302)

@app.route("/preview-broken-index")
def preview_broken_index():
    return render_template("index.html.broken-20260305-022203")

@app.route("/preview-index-rollback-022203")
def preview_index_rollback_022203():
    return render_template("index.html.rollback-darknet-base-20260305-022203")

@app.route("/preview-index-pre-restore-022759")
def preview_index_pre_restore_022759():
    return render_template("index.html.pre-restore-20260305-022759")

@app.route("/preview-app-0225")
def preview_app_0225():
    return render_template("app.html")

@app.route("/preview-index-bak-darknet")
def preview_index_bak_darknet():
    return render_template("index.html.bak-darknet-base")

@app.route("/preview-onboarding-legacy")
def preview_onboarding_legacy():
    return render_template("onboarding_preview.html")

@app.route("/preview-desktop-index-0217")
def preview_desktop_index_0217():
    return send_file("/Users/gracezhang/Desktop/index.html")

@app.route("/preview-vscode-history-0210")
def preview_vscode_history_0210():
    return send_file("/Users/gracezhang/Library/Application Support/Code/User/History/-59dccbba/kkey.html")

@app.route("/preview-vscode-history-0217")
def preview_vscode_history_0217():
    return send_file("/Users/gracezhang/Library/Application Support/Code/User/History/7f7983d4/mIdV.html")

@app.route("/preview-vscode-history-0210-fixed")
def preview_vscode_history_0210_fixed():
    return render_template("preview-vscode-0210-fixed.html")

@app.route("/preview-vscode-history-0217-fixed")
def preview_vscode_history_0217_fixed():
    return render_template("preview-vscode-0217-fixed.html")

@app.route("/preview-desktop-index-0217-fixed")
def preview_desktop_index_0217_fixed():
    return render_template("preview-desktop-0217-fixed.html")

@app.route("/preview-app-fixed")
def preview_app_fixed():
    return render_template("preview-vscode-0217-fixed.html")

@app.route("/preview-lobby-imfi-fixed")
def preview_lobby_imfi_fixed():
    return render_template("preview-lobby-imfi-fixed.html")

@app.route("/preview-lobby-snfs-fixed")
def preview_lobby_snfs_fixed():
    return render_template("preview-lobby-snfs-fixed.html")

@app.route("/preview-lobby-mca3-fixed")
def preview_lobby_mca3_fixed():
    return render_template("preview-lobby-mca3-fixed.html")

@app.route("/detect", methods=["POST"])
def detect():
    try:
        data = request.get_json()
        if not data or "image" not in data:
            return jsonify({"error": "No image provided"}), 400

        image_str = data["image"]
        if "," in image_str:
            image_str = image_str.split(",")[1]

        img_bytes = base64.b64decode(image_str)
        image = Image.open(io.BytesIO(img_bytes)).convert("RGB")

        predictions = ghost_detector(image)
        top_pred = predictions[0]
        label = top_pred["label"]
        score = float(top_pred["score"])

        ghost_threshold = 0.6
        ghost_level = max(0.0, (ghost_threshold - score) / ghost_threshold)
        ghost_level = round(ghost_level, 4)

        ghost_detected = ghost_level > 0.0

        if ghost_detected:
            msg = f"👻 Suspicious: model confidence {score * 100:.1f}% (ghost_level={ghost_level})"
        else:
            msg = f"🕯️ No ghost detected ({score * 100:.1f}% confidence)"

        return jsonify(
            {
                "label": label,
                "confidence": round(score, 4),
                "ghost_level": ghost_level,
                "ghost_detected": ghost_detected,
                "message": msg,
            }
        )

    except Exception as e:
        print("🔥 Error in /detect:")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5555, debug=True)
