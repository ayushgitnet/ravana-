"""Fetch the pinned public presets and inference graphs for development only."""
from huggingface_hub import snapshot_download

snapshot_download("Supertone/supertonic-3", revision="3cadd1ee6394adea1bd021217a0e650ede09a323",
                  allow_patterns=["onnx/*","voice_styles/*.json","config.json","LICENSE"],
                  local_dir=".npm-cache/vo/supertonic-3", token=False)

