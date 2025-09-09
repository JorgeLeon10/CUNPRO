// src/pages/Admin/Components/CurriculumBanner.tsx
import React from "react";
import { FiLayers } from "react-icons/fi";

type Props = { curriculumCode: string };

export const CurriculumBanner: React.FC<Props> = ({ curriculumCode }) => {
  return (
    <div className="mb-4 rounded-xl border border-slate-700 bg-slate-800/60 p-4 text-slate-100 flex items-center gap-3">
      <FiLayers className="text-xl" />
      <div>
        <p className="text-sm opacity-80">Malla en uso</p>
        <p className="text-lg font-semibold">
          Código de malla: {curriculumCode}
        </p>
      </div>
    </div>
  );
};
