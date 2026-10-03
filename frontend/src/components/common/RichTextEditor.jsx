import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import {
  FiBold,
  FiItalic,
  FiUnderline,
  FiList,
  FiCheckSquare,
  FiMessageSquare,
  FiLink,
  FiImage,
  FiMinus, // 👈 Added for Horizontal Rule
  FiRotateCcw,
} from "react-icons/fi";

const extensions = [
  StarterKit, // Includes HorizontalRule by default
  Underline,
  Link.configure({
    openOnClick: false,
    autolink: true,
    linkOnPaste: true,
  }),
  Image.configure({
    inline: true,
    allowBase64: true,
  }),
];

function ToolbarButton({ active, onClick, children, title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-xs"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Write your content here...",
}) {
  const editor = useEditor({
    extensions,
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        // 👈 Added max-h-[500px] and overflow-y-auto to make it scrollable
        class:
          "blog-editor min-h-[300px] max-h-[500px] overflow-y-auto px-4 py-3 text-slate-800 focus:outline-none prose max-w-none text-sm",
      },
    },
  });

  // Keep the editor synchronized if the parent loads or replaces content.
  useEffect(() => {
    if (!editor) return;

    const currentHTML = editor.getHTML();

    if (value !== currentHTML) {
      editor.commands.setContent(value || "", {
        emitUpdate: false,
      });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="min-h-[350px] animate-pulse rounded-xl border bg-slate-50" />
    );
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL", previousUrl);

    if (url === null) return;

    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const addImage = () => {
    const url = window.prompt("Enter image URL (e.g. from Unsplash or your storage):");

    if (url && url.trim() !== "") {
      editor.chain().focus().setImage({ src: url.trim() }).run();
    }
  };

  const currentHeadingLevel = () => {
    for (let i = 1; i <= 6; i++) {
      if (editor.isActive("heading", { level: i })) return String(i);
    }
    return "p";
  };

  const handleHeadingChange = (e) => {
    const val = e.target.value;
    if (val === "p") {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level: parseInt(val, 10) }).run();
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-xs">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 p-2.5">
        {/* Formatting Marks */}
        <ToolbarButton
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <FiBold className="h-4 w-4" />
          <span className="hidden sm:inline">Bold</span>
        </ToolbarButton>

        <ToolbarButton
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <FiItalic className="h-4 w-4" />
          <span className="hidden sm:inline">Italic</span>
        </ToolbarButton>

        <ToolbarButton
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <FiUnderline className="h-4 w-4" />
          <span className="hidden sm:inline">Underline</span>
        </ToolbarButton>

        <div className="mx-1 hidden h-6 w-px bg-slate-300 sm:block" />

        {/* Heading Level Dropdown */}
        <select
          value={currentHeadingLevel()}
          onChange={handleHeadingChange}
          title="Change text block type"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs focus:border-emerald-600 focus:outline-none cursor-pointer"
        >
          <option value="p">Paragraph</option>
          <option value="1">Heading 1 (H1)</option>
          <option value="2">Heading 2 (H2)</option>
          <option value="3">Heading 3 (H3)</option>
          <option value="4">Heading 4 (H4)</option>
          <option value="5">Heading 5 (H5)</option>
          <option value="6">Heading 6 (H6)</option>
        </select>

        <div className="mx-1 hidden h-6 w-px bg-slate-300 sm:block" />

        {/* Lists & Quotes */}
        <ToolbarButton
          title="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <FiList className="h-4 w-4" />
          <span className="hidden sm:inline">Bullet</span>
        </ToolbarButton>

        <ToolbarButton
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <FiCheckSquare className="h-4 w-4" />
          <span className="hidden sm:inline">List</span>
        </ToolbarButton>

        <ToolbarButton
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <FiMessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Quote</span>
        </ToolbarButton>

        {/* 👈 Added Horizontal Rule Button */}
        <ToolbarButton
          title="Insert Divider"
          active={false}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <FiMinus className="h-4 w-4" />
          <span className="hidden sm:inline">Divider</span>
        </ToolbarButton>

        <ToolbarButton
          title="Add link"
          active={editor.isActive("link")}
          onClick={setLink}
        >
          <FiLink className="h-4 w-4" />
          <span className="hidden sm:inline">Link</span>
        </ToolbarButton>

        <ToolbarButton
          title="Insert Image"
          active={false}
          onClick={addImage}
        >
          <FiImage className="h-4 w-4 text-emerald-600" />
          <span className="hidden sm:inline">Image</span>
        </ToolbarButton>

        <ToolbarButton
          title="Remove formatting"
          active={false}
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <FiRotateCcw className="h-4 w-4 text-slate-500" />
          <span className="hidden sm:inline text-slate-500">Clear</span>
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 flex items-center justify-between">
        <span>TipTap Rich Text CMS Engine</span>
        <span>Supports H1-H6, Dividers, Links & Images</span>
      </div>
    </div>
  );
}