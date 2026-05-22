
var db = db.getSiblingDB('spotify');

print("\n=======================================================");
print("--- Завдання 1: Топ-10 виконавців за середньою популярністю ---");
var topArtists = db.tracks.aggregate([
  { $unwind: "$artists" }, 
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      avg_pop: { $avg: "$popularity" }
    }
  },
  { $match: { track_count: { $gte: 5 } } }, 
  { $sort: { avg_pop: -1 } },                
  { $limit: 10 },                            
  {
    $project: {
      _id: 0,
      artist: "$_id",
      track_count: 1,
      avg_popularity: { $round: ["$avg_pop", 1] } 
    }
  }
]).toArray();
printjson(topArtists);


print("\n=======================================================");
print("--- Завдання 2: Розподіл треків за настроєм ---");
var moodDistribution = db.tracks.aggregate([
  {
    $project: {
      _id: 0,
      
      mood: {
        $switch: {
          branches: [
            {
              case: { $and: [{ $gte: ["$audio_features.valence", 0.5] }, { $gte: ["$audio_features.energy", 0.5] }] },
              then: "happy"
            },
            {
              case: { $and: [{ $lt: ["$audio_features.valence", 0.5] }, { $gte: ["$audio_features.energy", 0.5] }] },
              then: "angry"
            },
            {
              case: { $and: [{ $gte: ["$audio_features.valence", 0.5] }, { $lt: ["$audio_features.energy", 0.5] }] },
              then: "calm"
            }
          ],
          default: "sad" 
        }
      }
    }
  },
  {
   
    $group: {
      _id: "$mood",
      count: { $sum: 1 }
    }
  },
  { $sort: { count: -1 } }, 
  {
    $project: {
      _id: 0,
      mood: "$_id",
      count: 1
    }
  }
]).toArray();
printjson(moodDistribution);


print("\n=======================================================");
print("--- Завдання 3: Найбільш «танцювальний» жанр ---");
var danceableGenres = db.tracks.aggregate([
  {
    
    $group: {
      _id: "$track_genre",
      track_count: { $sum: 1 },
      avg_danceability: { $avg: "$audio_features.danceability" },
      avg_energy: { $avg: "$audio_features.energy" },
      avg_valence: { $avg: "$audio_features.valence" }
    }
  },
  { $match: { track_count: { $gte: 100 } } }, 
  { $sort: { avg_danceability: -1 } },         
  { $limit: 5 },                               
  {
    $project: {
      _id: 0,
      genre: "$_id",
      track_count: 1,
      avg_danceability: { $round: ["$avg_danceability", 3] },
      avg_energy: { $round: ["$avg_energy", 3] },
      avg_valence: { $round: ["$avg_valence", 3] }
    }
  }
]).toArray();
printjson(danceableGenres);