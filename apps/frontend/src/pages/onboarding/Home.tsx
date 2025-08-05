import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


import { getSchools } from "../../services/schoolService";
import type { School } from "../../services/schoolService";

import { getProgramsBySchool } from "../../services/programService";
import type { Program } from "../../services/programService";

import { useProgram } from "../../context/ProgramContext";

export default function Home() {
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const { setSelectedProgram } = useProgram();
  const navigate = useNavigate();

  useEffect(() => {
    getSchools().then(setSchools);
  }, []);

  const handleSchoolClick = (school: School) => {
    setSelectedSchool(school);
    getProgramsBySchool(school.id).then(setPrograms);
  };

  const handleProgramSelect = (program: Program) => {
    setSelectedProgram(program);
    navigate("/tests");
  };

  return (
    <div className="min-h-screen p-10 bg-blue-50">
      <h1 className="text-2xl font-bold text-blue-600 mb-6">
        Selecciona tu escuela
      </h1>

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {schools.map((school) => (
          <li
            key={school.id}
            className={`p-4 border rounded shadow cursor-pointer ${
              selectedSchool?.id === school.id
                ? "bg-blue-200"
                : "bg-white hover:bg-blue-100"
            }`}
            onClick={() => handleSchoolClick(school)}
          >
            {school.name}
          </li>
        ))}
      </ul>

      {selectedSchool && (
        <>
          <h2 className="text-xl font-semibold text-blue-800 mb-3">
            Programas de {selectedSchool.name}:
          </h2>
          <ul className="space-y-2">
            {programs.map((program) => (
              <li
                key={program.id}
                className="p-3 bg-white rounded shadow hover:bg-blue-100 cursor-pointer"
                onClick={() => handleProgramSelect(program)}
              >
                {program.name}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
