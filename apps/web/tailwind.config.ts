import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/contexts/**/*.{ts,tsx}",
    "./src/hooks/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/services/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f4f8f3",
          100: "#e5efe2",
          200: "#c9dec3",
          300: "#a9c99e",
          400: "#86ae78",
          500: "#6c955e",
          600: "#527447",
          700: "#435d3b",
          800: "#374c32",
          900: "#2f402b"
        },
        linen: {
          50: "#fbf8f2",
          100: "#f4ecdc",
          200: "#e9d7b8",
          300: "#d8ba88",
          400: "#c79d61"
        },
        graphite: {
          50: "#f7f7f6",
          100: "#e7e6e3",
          200: "#cbc8c2",
          300: "#a9a59c",
          400: "#7d786e",
          500: "#625d55",
          600: "#4d4943",
          700: "#3f3b36",
          800: "#302d29",
          900: "#211f1c"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(47, 64, 43, 0.10)",
        control: "0 1px 2px rgba(33, 31, 28, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
