from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.errors import AuthenticationError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import TokenResponse, UserCreate, UserLogin, UserRead


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def register(self, payload: UserCreate) -> TokenResponse:
        normalized_email = payload.email.lower()
        existing_user = (
            self.db.query(User)
            .filter((User.email == normalized_email) | (User.username == payload.username))
            .first()
        )
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="User with this email or username already exists",
            )

        user = User(
            email=normalized_email,
            username=payload.username,
            hashed_password=hash_password(payload.password),
            role="user",
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return self._build_token_response(user)

    def login(self, payload: UserLogin) -> TokenResponse:
        user = self.db.query(User).filter(User.email == payload.email.lower()).first()
        if not user or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User account is disabled")
        return self._build_token_response(user)

    def get_user_by_id(self, user_id: int) -> User:
        user = self.db.get(User, user_id)
        if not user:
            raise AuthenticationError("User not found")
        return user

    def _build_token_response(self, user: User) -> TokenResponse:
        token = create_access_token(subject=str(user.id), claims={"role": user.role, "username": user.username})
        return TokenResponse(
            access_token=token,
            user=UserRead(
                id=user.id,
                email=user.email,
                username=user.username,
                role=user.role,
                is_active=user.is_active,
            ),
        )
