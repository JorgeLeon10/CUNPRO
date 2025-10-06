// src/components/Ui/AutoIcon.tsx
import IconRegistry from "./IconRegistry";
import { pickIconNameForQuestion } from "./icon-pools";

type QType = "INTERACTIVE" | "MULTIPLE_CHOICE" | "CASE_STUDY";

type Props = {
  question: { id?: number; type: QType; text?: string };
  className?: string;
  size?: number | string;
  title?: string;
  forcedName?: string | null;
};

export default function AutoIcon({ question, className, size, title, forcedName }: Props) {
  const name =
    forcedName ??
    pickIconNameForQuestion({
      questionId: question.id,
      type: question.type,
      text: question.text,
    });

  return <IconRegistry name={name} className={className} size={size} title={title} />;
}
