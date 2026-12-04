import { normalizeText } from "@/shared/utils/text";

export const HighlightedText = ({
  text,
  query,
}: {
  text: string;
  query: string;
}) => {
  const term = query.trim();
  const index = normalizeText(text).indexOf(normalizeText(term));

  if (!term || index < 0) {
    return <>{text}</>;
  }

  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-transparent font-bold text-inherit underline underline-offset-2">
        {text.slice(index, index + term.length)}
      </mark>
      {text.slice(index + term.length)}
    </>
  );
};
