import re
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.slug import normalize_slug
from app.schemas.page_content import (
    PageContent,
    create_empty_page_content,
)


SlugStr = Annotated[
    str,
    Field(min_length=1, max_length=200),
]


class PageCreate(BaseModel):
    """Validate data required to create a page."""

    title: str = Field(
        default="Untitled",
        max_length=200,
    )

    content: PageContent = Field(
        default_factory=create_empty_page_content,
    )


class PageUpdate(BaseModel):
    """Validate changes to an existing page."""

    title: str | None = Field(
        default=None,
        max_length=200,
    )

    content: PageContent | None = None
    is_public: bool | None = None

    slug: str | None = Field(
        default=None,
        max_length=200,
    )

    @field_validator("slug", mode="before")
    @classmethod
    def normalize_slug_value(
        cls,
        value: object,
    ) -> str | None:
        """Normalize slug values before validation."""
        if value is None:
            return None

        if not isinstance(value, str):
            raise ValueError("Slug must be a string or null")

        return normalize_slug(value) or None

    @field_validator("slug")
    @classmethod
    def validate_slug(
        cls,
        value: str | None,
    ) -> str | None:
        """Validate that slugs are URL safe."""
        if value is None:
            return None

        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
            raise ValueError(
                "Slug must contain lowercase letters, numbers and hyphens"
            )

        return value


class PageOut(BaseModel):
    """Serialize a private editable page."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    slug: str | None
    is_public: bool
    content: PageContent


class PublicPageOut(BaseModel):
    """Serialize a published page."""

    model_config = ConfigDict(from_attributes=True)

    title: str
    slug: SlugStr
    content: PageContent
