import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-onboarding",
    "@storybook/addon-vitest",
    "@chromatic-com/storybook",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  // Next.jsと同様にNEXT_PUBLIC_*の環境変数をブラウザ側へ埋め込む（未定義だとprocess is not definedになる）
  viteFinal: async (config) => ({
    ...config,
    // preview.tsで使うルーターを事前に最適化し、テスト中のリロード（vitestの失敗原因）を防ぐ
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        "next/dist/shared/lib/router-context.shared-runtime",
      ],
    },
    define: {
      ...config.define,
      "process.env": Object.fromEntries(
        Object.entries(process.env).filter(([key]) =>
          key.startsWith("NEXT_PUBLIC_")
        )
      ),
    },
  }),
};

export default config;
