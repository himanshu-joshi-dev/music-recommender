import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.metrics.pairwise import cosine_similarity

FEATURES = [
    "danceability",
    "energy",
    "valence",
    "tempo",
    "acousticness",
    "instrumentalness",
]


class MusicRecommender:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path).dropna(
            subset=["track_name", "artists"] + FEATURES
        )
        self.df = self.df.drop_duplicates(
            subset=["track_name", "artists"]
        ).reset_index(drop=True)

        if "genre" not in self.df.columns:
            self.df["genre"] = "Unknown"

        self.scaler = StandardScaler()
        self.feature_matrix = self.scaler.fit_transform(self.df[FEATURES])

    def search_songs(self, query: str, limit: int = 10) -> list[dict]:
        mask = self.df["track_name"].str.contains(
            query, case=False, na=False
        ) | self.df["artists"].str.contains(query, case=False, na=False)

        cols = ["track_name", "artists", "genre"]
        return self.df[mask][cols].head(limit).to_dict(orient="records")

    def recommend(self, track_name: str, top_k: int = 6) -> list[dict]:
        matches = self.df.index[
            self.df["track_name"].str.lower() == track_name.lower()
        ].tolist()

        if not matches:
            return []

        idx = matches[0]
        sim_scores = cosine_similarity(
            self.feature_matrix[idx].reshape(1, -1),
            self.feature_matrix,
        ).flatten()

        similar_indices = sim_scores.argsort()[::-1][1 : top_k + 1]

        results = self.df.iloc[similar_indices][
            ["track_name", "artists", "genre", "energy", "valence", "tempo"]
        ].copy()
        results["similarity"] = sim_scores[similar_indices].round(3)

        return results.to_dict(orient="records")