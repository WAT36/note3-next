import type { Meta, StoryObj } from "@storybook/react";

import ProgrammingLanguageSelector from "./ProgrammingLanguageSelector";
import { RecoilRoot } from "recoil";

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: "Atom/ProgrammingLanguageSelector",
  component: ProgrammingLanguageSelector,
  decorators: [(story) => <RecoilRoot>{story()} </RecoilRoot>],
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: "centered",
    backgrounds: {
      default: "black",
      values: [
        { name: "black", value: "#000000" },
        { name: "white", value: "#ffffff" },
      ],
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ["autodocs"],
} satisfies Meta<typeof ProgrammingLanguageSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
export const Main: Story = {
  args: {},
};

// 言語数が多い場合はプルダウン表示になる
export const ManyLanguages: Story = {
  args: {
    languages: ["java", "python", "javascript", "go", "rust", "kotlin"],
  },
};
