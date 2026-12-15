export function saveSession(minutes) {
  const oldSessions =
    JSON.parse(localStorage.getItem("studySessions")) || [];

  const newSession = {
    id: Date.now(),
    minutes: minutes,
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  oldSessions.unshift(newSession);

  localStorage.setItem(
    "studySessions",
    JSON.stringify(oldSessions)
  );
}