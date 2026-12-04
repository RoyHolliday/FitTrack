const STORAGE_KEY = "fittrack.workouts";
const SETTINGS_KEY = "fittrack.settings";

const Storage = {
  getWorkouts() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  saveWorkouts(workouts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  },

  addWorkout(workout) {
    const workouts = this.getWorkouts();
    workouts.push(workout);
    this.saveWorkouts(workouts);
  },

  deleteWorkout(id) {
    const workouts = this.getWorkouts().filter((w) => w.id !== id);
    this.saveWorkouts(workouts);
  },

  getSettings() {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : { unit: "kg" };
  },

  saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },
};
