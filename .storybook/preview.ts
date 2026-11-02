import type { Preview } from "@storybook/react";
import { createElement } from "react";
import type { NextRouter } from "next/router";
import { RouterContext } from "next/dist/shared/lib/router-context.shared-runtime";
import "../src/styles/index.css";

// Storybook上ではNext.jsのルーターが無いため、useRouter用のダミーを渡す
const mockRouter: NextRouter = {
  basePath: "",
  pathname: "/",
  route: "/",
  query: {},
  asPath: "/",
  isLocaleDomain: false,
  isFallback: false,
  isReady: true,
  isPreview: false,
  push: async () => true,
  replace: async () => true,
  reload: () => {},
  back: () => {},
  forward: () => {},
  prefetch: async () => {},
  beforePopState: () => {},
  events: { on: () => {}, off: () => {}, emit: () => {} },
};

const preview: Preview = {
  decorators: [
    (Story) =>
      createElement(RouterContext.Provider, { value: mockRouter }, Story()),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
