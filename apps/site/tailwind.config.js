import theme from "../mobile/src/theme/colors.js";

export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: theme.colors,
            fontFamily: {
                mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
            },
        },
    },
    plugins: [],
};
