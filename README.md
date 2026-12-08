# Quiz Angler — Fishing Quiz Learning Game (Plug-in Edition)

A bright, 3D-cartoon HTML5 Canvas 2D multiple-choice fishing game inspired by *Gold Miner*, built with zero external framework dependencies so it can run standalone (e.g. GitHub Pages) or be embedded directly as a **Plug-in** inside any teaching platform.

## Features
- **Split-Mapping Learning Layout**: Top parchment question panel with color-coded `A / B / C / D` option cards mapped 1:1 to 4 swimming fish below (upright letter badges never flip when fish turn).
- **2-Minute Speed Training & Frenzy Mode**: 120-second countdown (`02:00`); Questions 1–3 feature 4 option fish, and Question 4+ triggers **Frenzy Mode** with 8 fish (4 lettered + 4 decoy fish).
- **Underwater Items & Collectible Power-ups**:
  - **Seaweed**: Heavy drag delay (no score penalty).
  - **Treasure Chest**: Restores `+20s` countdown (capped at `02:00`).
  - **Starfish**: High bonus score (`+150 pts`).
  - **Collectible Power-ups** (1 spawned per question, saved to top bar for manual use): `Freeze Fish` (5s), `Freeze Time` (8s), and `Aim Line` (8s).
- **End-of-Game Report & Mistake Review**: Displays final score, stars, completed count, first-try accuracy, max combo, and full mistake review with explanations.
- **Custom Audio Hot-Swap**: All BGM and SFX are configurable via `AUDIO/audio-config.json`.

---

## Backend Plug-in Integration Guide

### 1. Question JSON Format (`questions.json`)
```json
{
  "subject": "SEJ (Sejarah)",
  "title": "Tamadun India, China & Islam",
  "questionCount": 10,
  "timeLimitSeconds": 120,
  "questions": [
    {
      "id": "sej_01",
      "question": "Question stem text...",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "answer": "B",
      "explanation": "Explanation shown in Mistake Review..."
    }
  ]
}
```

### 2. Same-Origin JS Callback Integration
```javascript
window.FishingQuizPlugin.initGame({
  subject: "Mathematics",
  questionCount: 10,
  timeLimitSeconds: 120,
  questions: yourQuestionsArray,
  onGameFinish: function (resultPayload) {
    console.log("Quiz finished:", resultPayload);
  }
});
```

### 3. Cross-Origin `iframe` + `postMessage` Integration
**Host → Game (inject questions):**
```javascript
iframe.contentWindow.postMessage(
  {
    type: "FISHING_QUIZ_INIT",
    config: {
      subject: "Science",
      questionCount: 10,
      timeLimitSeconds: 120,
      questions: yourQuestionsArray
    }
  },
  "*"
);
```

**Game → Host (receive final report):**
```javascript
window.addEventListener("message", function (event) {
  if (event.data && event.data.type === "FISHING_QUIZ_FINISH") {
    const payload = event.data.payload;
    // payload includes:
    // subject, finishReason ("completed" | "timeout"),
    // totalQuestions, completedQuestions, score, stars,
    // totalTimeSeconds, totalTimeFormatted, remainingTimeSeconds,
    // firstTryCorrectCount, firstTryAccuracy, maxCombo,
    // mistakeQuestionIds, mistakes[]
  }
});
```
