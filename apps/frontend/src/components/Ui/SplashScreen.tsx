import React from "react";

type SplashScreenProps = {
  fadeOut: boolean;
};

const SplashScreen: React.FC<SplashScreenProps> = ({ fadeOut }) => {
  return (
    <div
      className={`min-h-screen flex items-center justify-center transition-opacity duration-500 bg-gradient-to-b from-[#001F54] to-[#3F3D56] ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <img
          src="/LogoBlanco.svg"
          alt="Logo CUN"
          className="w-40 h-auto drop-shadow-xl"
        />
        <span className="text-white text-sm tracking-wide font-light">
          Corporación Unificada Nacional de Educación Superior
        </span>
      </div>
    </div>
  );
};

export default SplashScreen;
