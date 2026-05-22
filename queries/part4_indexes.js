
var db = db.getSiblingDB('spotify');

print("\n=======================================================");
print("--- Завдання 1: Аналіз запиту ДО створення індексу ---");


db.tracks.dropIndexes();


var explainBefore = db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats");

print("Тип пошуку (stage):", explainBefore.queryPlanner.winningPlan.stage);
print("Кількість перевірених документів (totalDocsExamined):", explainBefore.executionStats.totalDocsExamined);
print("Час виконання в мс (executionTimeMillis):", explainBefore.executionStats.executionTimeMillis);


print("\n--- Створюємо оптимальний складений індекс... ---");

db.tracks.createIndex({
  track_genre: 1,
  popularity: -1,
  "audio_features.danceability": 1
});


print("\n--- Аналіз запиту ПІСЛЯ створення індексу ---");
var explainAfter = db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats");

print("Тип пошуку (stage):", explainAfter.queryPlanner.winningPlan.stage);

print("Назва використаного індексу:", explainAfter.queryPlanner.winningPlan.inputStage.indexName || "Індекс не знайдено");
print("Кількість перевірених документів (totalDocsExamined):", explainAfter.executionStats.totalDocsExamined);
print("Час виконання в мс (executionTimeMillis):", explainAfter.executionStats.executionTimeMillis);


print("\n=======================================================");
print("--- Завдання 2: Створення складеного індексу для фонової роботи ---");

db.tracks.createIndex({
  explicit: 1,
  "audio_features.instrumentalness": 1,
  "audio_features.speechiness": 1
});

var explainBackground = db.tracks.find({
  "audio_features.loudness": { $lt: -10 },
  "audio_features.speechiness": { $lt: 0.1 },
  "audio_features.instrumentalness": { $gt: 0.5 },
  explicit: false
}).explain("executionStats");

print("Тип пошуку для фонової роботи:", explainBackground.queryPlanner.winningPlan.stage);
print("Індекс використано:", explainBackground.queryPlanner.winningPlan.inputStage.indexName || "Ні");