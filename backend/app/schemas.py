from pydantic import BaseModel, Field


class RecommendRequest(BaseModel):
    track_name: str
    top_k: int = Field(default=6, ge=1, le=20)