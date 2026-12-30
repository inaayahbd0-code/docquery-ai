from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict, EmailStr, field_validator

class UserCreate(BaseModel):
    username: str = Field( min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=72
    )
    fullname: str | None = Field(default=None, max_length=100)
    position: str | None = Field(default=None, max_length=100)
    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes.")
        return value

class UserLogin(BaseModel):
    email : EmailStr
    password: str

class UserResponse(BaseModel):
    id: UUID
    username: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str