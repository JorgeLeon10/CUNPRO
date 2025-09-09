// src/pages/auth/Terms.tsx
import React, { useState } from "react";
import Lottie from "lottie-react";
import Logo from "../../assets/images/LogoBlanco.svg";
import Animation_FelizUno from "../../assets/Animations/19_KUN_Animation_FelizUno.json";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAudio } from "../audio/useAudio";

const Terms: React.FC = () => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const navigate = useNavigate();
  const { play } = useAudio();

  const handleOpenModal = () => {
    play("ui.modalOpen");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    play("ui.popup");
    setShowModal(false);
  };

  const handleNext = () => {
    play("ui.continue");
    navigate("/welcome"); // ruta donde comienza la actividad
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex flex-col items-center justify-center px-4 relative font-inter">
      {/* Logo */}
      <img src={Logo} alt="Logo CUN" className="absolute top-10 left-10 w-30" />

      {/* Personaje */}
      <Lottie
        animationData={Animation_FelizUno}
        loop
        autoplay
        style={{
          width: "300px",
          height: "300px",
          filter: "drop-shadow(0px 5px 5px rgba(92, 100, 167, 0.58))",
        }}
      />

      {/* Título */}
      <h2 className="text-3xl md:text-4xl font-bold mb-6">
        Términos y Condiciones
      </h2>

      {/* Texto resumido */}
      <p className="max-w-2xl text-center text-base md:text-lg font-normal leading-relaxed mb-6">
        Al utilizar esta aplicación, aceptas nuestros términos y condiciones. Te
        recomendamos leerlos detenidamente para conocer el uso permitido,
        responsabilidades y políticas de privacidad. El uso continuo de la app
        implica tu aceptación de estos términos.
      </p>

      {/* "Leer más" como texto estilo enlace */}
      <span
        onClick={handleOpenModal}
        className="text-lg underline text-white transition cursor-pointer mb-6"
      >
        Leer más
      </span>

      {/* Botón siguiente llamativo */}
      <button
        onMouseDown={() => play("ui.click")}
        onClick={handleNext}
        className="bg-green-600 hover:bg-green-700 transition text-white text-lg font-medium px-10 py-3 rounded-lg shadow-lg"
      >
        ACEPTAR
      </button>

      {/* Modal animado */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50"
            onClick={handleCloseModal} // cerrar si clickea fuera
          >
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white text-slate-900 rounded-xl p-8 max-w-2xl w-full shadow-lg"
              onClick={(e) => e.stopPropagation()} // evita cerrar por click dentro
            >
              <h3 className="text-2xl font-bold mb-4 text-center">
                Términos y Condiciones de Uso
              </h3>
              <ol className="text-sm space-y-2 list-decimal pl-5">
                <li>
                  Uso adecuado: Esta aplicación está diseñada con fines
                  educativos. Se debe usar de forma responsable.
                </li>
                <li>
                  Propiedad intelectual: Todos los contenidos pertenecen a la
                  institución o a sus autores originales.
                </li>
                <li>
                  Datos personales: La información académica se tratará de forma
                  confidencial y segura.
                </li>
                <li>
                  Responsabilidad: La institución no se hace responsable del uso
                  indebido de la app.
                </li>
                <li>
                  Modificaciones: Los términos pueden cambiar sin previo aviso,
                  se recomienda revisarlos frecuentemente.
                </li>
              </ol>
              <p className="mt-4 text-sm text-center">
                Al continuar usando esta aplicación, reconoces haber leído y
                aceptado estos términos.
              </p>
              <div className="mt-6 text-center">
                <button
                  onMouseDown={() => play("ui.click")}
                  onClick={handleCloseModal}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium shadow-md"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Terms;
