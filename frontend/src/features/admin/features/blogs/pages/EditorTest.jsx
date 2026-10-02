import { useState } from "react";
import RichTextEditor from "../../../../../components/common/RichTextEditor";

export default function EditorTest() {
  const [content, setContent] = useState("");

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-8">
      <h1 className="text-2xl font-bold">Editor test</h1>

      <RichTextEditor value={content} onChange={setContent} />

      <div>
        <h2 className="mb-2 font-semibold">HTML output</h2>
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-white">
          {content}
        </pre>
      </div>
    </div>
  );
}