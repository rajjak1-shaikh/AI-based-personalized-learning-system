from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # MongoDB
    MONGODB_URI: str

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # ignore other environment variables such as PORT, GOOGLE_API_KEY


settings = Settings()
