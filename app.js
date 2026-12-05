const $ = (id) => document.getElementById(id);
let audioUrl = null;

$("script").addEventListener("input", () => {
  $("charCount").textContent = `${$("script").value.length.toLocaleString()} / 5,000`;
});

async function loadVoices() {
  try {
    const status = await fetch("/api/status").then(r => r.json());
    $("connectionLabel").textContent = status.configured ? "Voice API connected" : "API key required";
    const response = await fetch("/api/voices");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to load voices.");
    $("voice").innerHTML = "";
    data.voices.forEach(v => {
      const option = document.createElement("option");
      option.value = v.voice_id;
      option.textContent = `${v.name}${v.category ? " · " + v.category : ""}`;
      $("voice").appendChild(option);
    });
    if (!data.voices.length) throw new Error("No voices found in your voice library.");
  } catch (err) {
    $("voice").innerHTML = '<option value="">Voice list unavailable</option>';
    $("message").textContent = err.message;
  }
}

$("generate").addEventListener("click", async () => {
  const text = $("script").value.trim();
  if (!text) { $("message").textContent = "Please enter some text first."; return; }
  if (!$("voice").value) { $("message").textContent = "A voice is required. Check your API key and voice library."; return; }
  const button = $("generate");
  button.disabled = true;
  button.textContent = "Generating your voice…";
  $("message").textContent = "Creating your audio. This may take a moment.";
  $("message").className = "message";
  $("result").classList.add("hidden");
  try {
    const response = await fetch("/api/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceId: $("voice").value, modelId: $("model").value })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Speech generation failed.");
    }
    const blob = await response.blob();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = URL.createObjectURL(blob);
    $("player").src = audioUrl;
    $("download").href = audioUrl;
    $("result").classList.remove("hidden");
    $("message").textContent = "Your voiceover is ready.";
    $("message").className = "message ok";
  } catch (err) {
    $("message").textContent = err.message;
  } finally {
    button.disabled = false;
    button.innerHTML = '<span>✦</span> Generate speech <span class="arrow">→</span>';
  }
});

loadVoices();