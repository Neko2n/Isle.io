import tseslint from "typescript-eslint";

export default tseslint.config({
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser },
    rules: {
        "no-warning-comments": ["warn", {
            terms: ["todo", "fixme"],
            location: "start",
        }],
    },
});