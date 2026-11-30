from typing import Annotated, Any

from pydantic import BeforeValidator


def create_empty_page_content() -> dict[str, Any]:
    """Create an empty Tiptap document."""
    return {
        "type": "doc",
        "content": [
            {
                "type": "paragraph",
            }
        ],
    }


def create_inline_content(text: str) -> list[dict[str, Any]]:
    """Convert plain text and line breaks into inline nodes."""
    normalized_text = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = normalized_text.split("\n")

    nodes: list[dict[str, Any]] = []

    for index, line in enumerate(lines):
        if index > 0:
            nodes.append({"type": "hardBreak"})

        if line:
            nodes.append(
                {
                    "type": "text",
                    "text": line,
                }
            )

    return nodes


def convert_legacy_blocks(
    blocks: object,
) -> list[dict[str, Any]]:
    """Convert legacy document blocks into Tiptap nodes."""
    if not isinstance(blocks, list):
        raise ValueError("Legacy blocks must be a list")

    nodes: list[dict[str, Any]] = []

    for block in blocks:
        if not isinstance(block, dict):
            raise ValueError("Each legacy block must be an object")

        block_type = block.get("type")
        text = block.get("text")

        if not isinstance(text, str):
            raise ValueError("Legacy block text must be a string")

        if block_type == "paragraph":
            node: dict[str, Any] = {
                "type": "paragraph",
            }

        elif block_type == "heading":
            level = block.get("level")

            if type(level) is not int or level not in (1, 2, 3):
                raise ValueError("Invalid legacy heading level")

            node = {
                "type": "heading",
                "attrs": {
                    "level": level,
                },
            }

        else:
            raise ValueError(
                f"Unsupported legacy block type: {block_type}"
            )

        inline_content = create_inline_content(text)

        if inline_content:
            node["content"] = inline_content

        nodes.append(node)

    return nodes or [{"type": "paragraph"}]


def validate_content_node(
    node: object,
    depth: int = 0,
) -> None:
    """Validate the basic structure of a document node."""
    if depth > 50:
        raise ValueError("Document nesting limit exceeded")

    if not isinstance(node, dict):
        raise ValueError("Document nodes must be objects")

    node_type = node.get("type")

    if not isinstance(node_type, str) or not node_type:
        raise ValueError("Document nodes must have a valid type")

    if node_type == "text":
        text = node.get("text")

        if not isinstance(text, str) or not text:
            raise ValueError("Text nodes must contain non-empty text")

        if "content" in node:
            raise ValueError("Text nodes cannot contain child nodes")

    if "attrs" in node and not isinstance(node["attrs"], dict):
        raise ValueError("Node attributes must be an object")

    if "marks" in node:
        marks = node["marks"]

        if not isinstance(marks, list):
            raise ValueError("Node marks must be a list")

        for mark in marks:
            if not isinstance(mark, dict):
                raise ValueError("Marks must be objects")

            mark_type = mark.get("type")

            if not isinstance(mark_type, str) or not mark_type:
                raise ValueError("Marks must have a valid type")

            if "attrs" in mark and not isinstance(mark["attrs"], dict):
                raise ValueError("Mark attributes must be an object")

    if "content" in node:
        children = node["content"]

        if not isinstance(children, list):
            raise ValueError("Child content must be a list")

        for child in children:
            validate_content_node(child, depth + 1)


def normalize_page_content(value: object) -> dict[str, Any]:
    """Normalize legacy content and validate Tiptap documents."""
    if not isinstance(value, dict):
        raise ValueError("Page content must be an object")

    if value.get("type") != "doc":
        raise ValueError("Page content must have a doc root")

    if "blocks" in value:
        if "content" in value:
            raise ValueError("Document contains conflicting content formats")

        value = {
            "type": "doc",
            "content": convert_legacy_blocks(value["blocks"]),
        }

    content = value.get("content")

    if not isinstance(content, list):
        raise ValueError("Document content must be a list")

    if not content:
        return create_empty_page_content()

    validate_content_node(value)

    return value


PageContent = Annotated[
    dict[str, Any],
    BeforeValidator(normalize_page_content),
]
