
var db = db.getSiblingDB('spotify');

print("🚀 Починаємо трансформацію даних у документо-орієнтовану схему...");

// Видаляємо стару колекцію tracks, якщо вона існувала, для чистого перезапуску
db.tracks.drop();

// Запускаємо пайплайн агрегації
db.tracks_raw.aggregate([
  {
    $project: {
      _id: 1,
      track_id: 1,
      track_name: 1,
      album_name: 1,
      explicit: 1,
      popularity: 1,
      duration_ms: 1,
      track_genre: 1,
      
      // 1. Перетворюємо рядок виконавців "Artist1; Artist2" на масив ["Artist1", "Artist2"]
      artists: {
        $map: {
          input: { $split: ["$artists", ";"] },
          as: "artist",
          in: { $trim: { input: "$$artist" } }
        }
      },
      
      // 2. Збираємо всі аудіо-характеристики у вкладений об'єкт
      audio_features: {
        danceability: "$danceability",
        energy: "$energy",
        loudness: "$loudness",
        speechiness: "$speechiness",
        acousticness: "$acousticness",
        instrumentalness: "$instrumentalness",
        liveness: "$liveness",
        valence: "$valence",
        tempo: "$tempo",
        key: "$key",
        mode: "$mode",
        time_signature: "$time_signature"
      },
      
      // 3. Додаємо тривалість у секундах з округленням до 1 знака
      duration_sec: {
        $round: [{ $divide: ["$duration_ms", 1000] }, 1]
      },
      
      // 4. Додаємо категорію популярності треку (popularity_tier)
      popularity_tier: {
        $switch: {
          branches: [
            { case: { $gte: ["$popularity", 70] }, then: "high" },
            { case: { $and: [{ $gte: ["$popularity", 40] }, { $lt: ["$popularity", 70] }] }, then: "medium" }
          ],
          default: "low"
        }
      }
    }
  },
  {
    // 5. Вивантажуємо результат у нову колекцію "tracks"
    $out: "tracks"
  }
]);

print("✅ Трансформація завершена успішно!");
print("Кількість документів у новій колекції tracks: " + db.tracks.countDocuments({}));