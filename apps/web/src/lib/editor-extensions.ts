import StarterKit from "@tiptap/starter-kit";

export function createDocumentExtensions(editable = true) {
  return [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3],
      },
      link: {
        openOnClick: !editable,
      },
    }),
  ];
}