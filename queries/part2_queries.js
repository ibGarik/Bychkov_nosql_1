
var db = db.getSiblingDB('spotify');

print("\n=======================================================");
print("--- Завдання 1: Треки для вечірки (Перші 3 результати) ---");
var partyTracks = db.tracks.find({
  "audio_features.danceability": { $gt: 0.7 },
  "audio_features.energy": { $gt: 0.7 },
  duration_ms: { $gte: 180000, $lte: 300000 }
}).limit(3).toArray();
printjson(partyTracks);


print("\n=======================================================");
print("--- Завдання 2: Виконавці, у яких усі треки популярні (Топ-20) ---");
var popularArtists = db.tracks.aggregate([
  { $unwind: "$artists" }, 
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 }, 
      min_popularity: { $min: "$popularity" }, 
      avg_popularity: { $avg: "$popularity" }  
    }
  },
  {
    $match: {
      track_count: { $gte: 3 },      
      min_popularity: { $gte: 60 }   
    }
  },
  { $sort: { avg_popularity: -1 } }, 
  { $limit: 20 },                     
  {
    $project: {
      _id: 0,
      artist: "$_id",
      track_count: 1,
      min_popularity: 1,
      avg_popularity: { $round: ["$avg_popularity", 1] } 
    }
  }
]).toArray();
printjson(popularArtists);


print("\n=======================================================");
print("--- Завдання 3: Нетипові треки (Outliers по жанрах, перші 2 жанри) ---");
var outliers = db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      avg_tempo: { $avg: "$audio_features.tempo" },
      std_tempo: { $stdDevPop: "$audio_features.tempo" }, 
      tracks: { $push: "$$ROOT" } 
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_tempo: { $round: ["$avg_tempo", 1] },
      outlier_threshold: { $round: [{ $add: ["$avg_tempo", { $multiply: [2, "$std_tempo"] }] }, 1] },
      
      outlier_tracks: {
        $filter: {
          input: "$tracks",
          as: "track",
          cond: { $gt: ["$$track.audio_features.tempo", { $add: ["$avg_tempo", { $multiply: [2, "$std_tempo"] }] }] }
        }
      }
    }
  },
  
  {
    $project: {
      genre: 1,
      avg_tempo: 1,
      outlier_threshold: 1,
      outliers_count: { $size: "$outlier_tracks" },
      outlier_tracks: {
        $map: {
          input: "$outlier_tracks",
          as: "t",
          in: {
            _id: "$$t._id",
            track_name: "$$t.track_name",
            popularity: "$$t.popularity",
            artists: "$$t.artists",
            audio_features: { tempo: "$$t.audio_features.tempo" }
          }
        }
      }
    }
  },
  { $limit: 2 } /
]).toArray();
printjson(outliers);


print("\n=======================================================");
print("--- Завдання 4: Треки для фонової роботи (Перші 3 результати) ---");
var backgroundTracks = db.tracks.find({
  "audio_features.loudness": { $lt: -10 },
  "audio_features.speechiness": { $lt: 0.1 },
  "audio_features.instrumentalness": { $gt: 0.5 },
  explicit: false
}).limit(3).toArray();
printjson(backgroundTracks);