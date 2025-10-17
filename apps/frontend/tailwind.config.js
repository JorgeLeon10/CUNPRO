// tailwind.config.js
module.exports = {
  // darkMode: 'class',  // opcional; puedes borrarlo
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        // --- Tus keyframes existentes ---
        "star-movement-bottom": {
          "0%": { transform: "translate(0%,0%)", opacity: "1" },
          "100%": { transform: "translate(-100%,0%)", opacity: "0" },
        },
        "star-movement-top": {
          "0%": { transform: "translate(0%,0%)", opacity: "1" },
          "100%": { transform: "translate(100%,0%)", opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },

        // --- El nuevo keyframe añadido aquí ---
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 6px -4px #00D3F2" }, // <-- El estado inicial ahora es casi invisible
          "50%": { boxShadow: "0 0 7px -2px #00D3F2" }, // <-- El brillo es más pequeño, suave y cercano al borde
        },
      },
      animation: {
        // --- Tus animaciones existentes ---
        "star-movement-bottom":
          "star-movement-bottom linear infinite alternate",
        "star-movement-top": "star-movement-top linear infinite alternate",
        float: "float 3s ease-in-out infinite",

        // --- La nueva animación añadida aquí ---
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
