import { useEffect, useState } from "react";
import { useProgram } from "../../context/ProgramContext";
import { getQuestionsByProgram } from "../../services/questionService";
import type { Question } from "../../types";

export default function TestMain() {
  const { selectedProgram } = useProgram();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedProgram) {
      getQuestionsByProgram(selectedProgram.id).then((data) => {
        setQuestions(data);
        setLoading(false);
      });
    }
  }, [selectedProgram]);

  if (!selectedProgram) {
    return <p className="p-6 text-red-600">No hay programa seleccionado.</p>;
  }

  if (loading) {
    return <p className="p-6">Cargando preguntas...</p>;
  }

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">
        Prueba de {selectedProgram.name}
      </h1>

      <ul className="space-y-6">
        {questions.map((q, index) => (
          <li key={q.id} className="bg-white p-4 rounded shadow">
            <p className="mb-2 font-semibold">
              {index + 1}. {q.text}
            </p>

            {q.options?.map((opt, i) => (
              <label key={i} className="flex items-center gap-2 pl-4">
                <input type="radio" name={`q-${q.id}`} />
                {opt}
              </label>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
