export const LANGUAGES = {
  js: { label: "JavaScript", monaco: "javascript" },
  ts: { label: "TypeScript", monaco: "typescript" },
  py: { label: "Python", monaco: "python" },
  java: { label: "Java", monaco: "java" },
  cpp: { label: "C++", monaco: "cpp" },
  c: { label: "C", monaco: "c" },
  html: { label: "HTML", monaco: "html" },
  css: { label: "CSS", monaco: "css" },
  json: { label: "JSON", monaco: "json" },
  md: { label: "Markdown", monaco: "markdown" },
};

export const RUNNABLE = ["js", "ts", "py", "java", "cpp", "c"];

export function getExt(fileName) {
  return fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
}

export function getLanguage(fileName) {
  return (
    LANGUAGES[getExt(fileName)] || { label: "Plain Text", monaco: "plaintext" }
  );
}
