export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      canvas: "var(--color-canvas)",
      surface: "var(--color-surface)",
      sidebar: "var(--color-sidebar)",
      "sidebar-active": "var(--color-sidebar-active)",
      primary: "var(--color-primary)",
      accent: "var(--color-accent)",
      peach: "var(--color-peach)",
      text: "var(--color-text)",
      heading: "var(--color-heading)",
      muted: "var(--color-muted)",
      support: "var(--color-support)",
      border: "var(--color-border)",
      success: "var(--color-success)",
      danger: "var(--color-danger)",
      overlay: "var(--overlay)",
      current: "currentColor",
      transparent: "transparent",
    },
    extend: {
      fontFamily: { sans: ["Manrope Variable", "sans-serif"] },
      borderRadius: { card: "14px", control: "10px" },
    },
  },
};
