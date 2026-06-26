from flask import Flask, request, jsonify
from flask_cors import CORS
from normalizer import run_pipeline, ALL_STEPS, STEP_LABELS

app = Flask(__name__)
CORS(app)


@app.get("/steps")
def get_steps():
    return jsonify([{"id": s, "label": STEP_LABELS[s]} for s in ALL_STEPS])


@app.post("/normalize")
def normalize():
    body = request.get_json(silent=True) or {}
    text = body.get("text", "").strip()
    steps = body.get("steps", ALL_STEPS)

    if not text:
        return jsonify({"stages": [], "stats": {"original": 0, "final": 0, "reduction": 0}, "final_text": ""})

    result = run_pipeline(text, steps)
    return jsonify(result)


if __name__ == "__main__":
    print("Text Normalization Lab API running at http://localhost:5000")
    app.run(debug=True, port=5000)
