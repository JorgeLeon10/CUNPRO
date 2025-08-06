import React from 'react';
import { FiMenu } from 'react-icons/fi'; 


const semesters: Semester[] = [
  {
    title: 'primer semestre',
    subtitle: 'Ciclo Básico',
    total: 8,
    completed: 0,
    color: 'red-500',
  },
  {
    title: 'segundo semestre',
    subtitle: 'Núcleo de programación y software',
    total: 8,
    completed: 0,
    color: 'gray-500',
  },
  {
    title: 'tercer semestre',
    subtitle: 'Sistemas, redes y hardware',
    total: 8,
    completed: 0,
    color: 'green-500',
  },
  {
    title: 'cuarto semestre',
    subtitle: 'Núcleo de programación y software',
    total: 8,
    completed: 0,
    color: 'gray-500',
  },
  {
    title: 'quinto semestre',
    subtitle: 'Sistemas, redes y hardware',
    total: 6,
    completed: 0,
    color: 'red-500',
  },
  {
    title: 'sexto semestre',
    subtitle: 'Gestión y proyectos',
    total: 6,
    completed: 0,
    color: 'red-500',
  },
  {
    title: 'séptimo semestre',
    subtitle: 'Especialización técnica y tendencias',
    total: 8,
    completed: 0,
    color: 'gray-500',
  },
  {
    title: 'octavo semestre',
    subtitle: 'Formación complementaria y humanística',
    total: 5,
    completed: 0,
    color: 'red-500',
  },
];

type ProgressBarProps = {
  completed: number;
  total: number;
  color: 'red-500' | 'gray-500' | 'green-500';
};

const ProgressBar = ({ completed, total, color }: ProgressBarProps) => {
  const percentage = (completed / total) * 100;
  const bgColors: Record<ProgressBarProps['color'], string> = {
    'red-500': 'bg-red-500',
    'gray-500': 'bg-gray-500',
    'green-500': 'bg-green-500',
  };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div
        className={`h-full ${bgColors[color]} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  );
};

type Semester = {
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: 'red-500' | 'gray-500' | 'green-500';
};

const SemesterCard = ({ semester }: { semester: Semester }) => (
  <div className="bg-white rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all">
    <div>
      <p className="text-xs font-semibold text-slate-950 leading-snug">{semester.subtitle}</p>
      <h3 className="text-lg font-semibold text-slate-950">{semester.title}</h3>
    </div>
    <div className="mt-2">
      <ProgressBar completed={semester.completed} total={semester.total} color={semester.color} />
      <p className="text-right text-sm font-bold text-gray-400 mt-1">
        {semester.completed}/{semester.total}
      </p>
    </div>
  </div>
);

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]  text-white font-inter p-4 md:p-10">
      {/* Header de perfil */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <img
            src="https://api.dicebear.com/7.x/adventurer/svg?seed=Camila"
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
            />
          <div>
            <h1 className="text-2xl font-bold">Laura Camila</h1>
            <p className="text-lg font-medium">Lopez Caro</p>
          </div>
        </div>
         {/* Ícono de menú hamburguesa */}
        <button className="text-indigo-100 p-1 rounded-sm hover:bg-indigo-200 hover:text-slate-950 transition">
    <FiMenu size={34} />
  </button>
      </header>

      {/* Título */}
      <h2 className="text-4xl font-semibold mb-22">Escuela de ingeniería</h2>

      {/* Panel superior con info del programa */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Panel de progreso del programa */}
        <div className="bg-white text-slate-950 col-span-1 md:col-span-2 p-10 rounded-xl shadow flex flex-col justify-between">
          <div>
            <p className="text-3xl font-semibold">Ingeniería</p>
            <h3 className="text-5xl font-bold">de sistemas</h3>
          </div>
          <div className="mt-8">
            <p className="text-sm font-semibold text-gray-400 mb-1">Avance 50%</p>
            <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-400" style={{ width: '50%' }} />
            </div>
          </div>
        </div>

        {/* Panel derecho (puede ser un slider o mensaje motivacional) */}
        <div className="bg-white rounded-xl shadow h-full p-6"></div>
      </div>

      {/* Semestres */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
        {semesters.map((semester, index) => (
          <SemesterCard key={index} semester={semester} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
