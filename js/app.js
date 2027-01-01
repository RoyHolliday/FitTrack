const views = ["home", "log", "history", "settings"];

function showView(name) {
  views.forEach((v) => {
    document.getElementById("view-" + v).classList.toggle("hidden", v !== name);
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === name);
  });
  if (name === "home") renderHome();
  if (name === "history") renderHistory();
  if (name === "log") renderExerciseOptions();
}

function formatDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function workoutLabel(w) {
  const unit = Storage.getSettings().unit;
  const weight = w.weight ? ` @ ${+w.weight.toFixed(1)}${unit}` : "";
  return `${w.exercise} - ${w.sets}x${w.reps}${weight}`;
}

function renderExerciseOptions() {
  const names = [...new Set(Storage.getWorkouts().map((w) => w.exercise))];
  const datalist = document.getElementById("exercise-options");
  datalist.innerHTML = "";
  names.forEach((n) => {
    const opt = document.createElement("option");
    opt.value = n;
    datalist.appendChild(opt);
  });
}

function setDefaultDate() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.querySelector('#log-form input[name="date"]').value = now.toISOString().slice(0, 10);
}

function renderHome() {
  const workouts = Storage.getWorkouts();
  document.getElementById("stat-total").textContent = workouts.length;
  const last = workouts[workouts.length - 1];
  document.getElementById("stat-last").textContent = last ? formatDate(last.date) : "-";
  const volume = workouts.reduce((sum, w) => sum + w.sets * w.reps * w.weight, 0);
  document.getElementById("stat-volume").textContent = `${Math.round(volume)} ${Storage.getSettings().unit}`;
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const thisWeek = workouts.filter((w) => new Date(w.date) >= weekAgo).length;
  document.getElementById("stat-week").textContent = thisWeek;

  const list = document.getElementById("recent-list");
  list.innerHTML = "";
  workouts.slice(-5).reverse().forEach((w) => {
    const li = document.createElement("li");
    li.textContent = workoutLabel(w);
    list.appendChild(li);
  });
}

function renderHistory() {
  const workouts = Storage.getWorkouts()
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
  const list = document.getElementById("history-list");
  list.innerHTML = "";
  if (workouts.length === 0) {
    list.innerHTML = '<li class="empty">No workouts logged yet.</li>';
    return;
  }
  workouts.forEach((w) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${formatDate(w.date)}: ${workoutLabel(w)}`;
    if (w.notes) {
      const notes = document.createElement("small");
      notes.className = "notes";
      notes.textContent = w.notes;
      text.appendChild(document.createElement("br"));
      text.appendChild(notes);
    }
    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete ${w.exercise}`);
    del.addEventListener("click", () => {
      if (!confirm("Delete this workout?")) return;
      Storage.deleteWorkout(w.id);
      renderHistory();
    });
    li.appendChild(text);
    li.appendChild(del);
    list.appendChild(li);
  });
}

document.getElementById("log-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  Storage.addWorkout({
    id: Date.now(),
    date: data.get("date"),
    exercise: data.get("exercise"),
    sets: Number(data.get("sets")),
    reps: Number(data.get("reps")),
    weight: Number(data.get("weight")) || 0,
    notes: data.get("notes").trim(),
  });
  e.target.reset();
  setDefaultDate();
  showView("history");
});

const unitSelect = document.getElementById("unit-select");
unitSelect.value = Storage.getSettings().unit;
unitSelect.addEventListener("change", () => {
  Storage.saveSettings({ unit: unitSelect.value });
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => showView(btn.dataset.view));
});

setDefaultDate();
showView("home");
