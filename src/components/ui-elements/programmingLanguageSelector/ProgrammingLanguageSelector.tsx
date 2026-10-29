import { useRecoilState } from "recoil";
import { programmingLanguageState } from "../../../atoms/ProgrammingLanguage";
import { PROGRAMMING_LANGUAGE_NAME } from "../../../lib/constants";

// 表示用の言語名
const LANGUAGE_LABEL: { [key: string]: string } = {
  java: "Java",
  python: "Python",
  javascript: "JavaScript",
  go: "Go",
};

// この数を超える言語がある場合、横幅が広がりすぎないようプルダウン表示に切り替える
const MAX_SEGMENTED_LANGUAGES = 4;

type Props = {
  languages?: string[];
};

const ProgrammingLanguageSelector = ({
  languages = PROGRAMMING_LANGUAGE_NAME,
}: Props) => {
  // Recoilのステートとして利用する(localStorageへの保存はatom側で行う)
  const [programmingLanguage, setProgrammingLanguage] = useRecoilState(
    programmingLanguageState
  );
  const changeLanguage = (language: string) => {
    setProgrammingLanguage({ language });
  };

  return (
    <fieldset className="ml-auto mr-3 my-4 flex items-center gap-2">
      <legend className="sr-only">表示するプログラミング言語</legend>
      <span
        aria-hidden="true"
        className="font-mono text-sm text-gray-500 dark:text-gray-400"
      >
        {"</>"}
      </span>
      {languages.length <= MAX_SEGMENTED_LANGUAGES ? (
        // セグメントコントロール(タグと同じ白黒・丸型のデザイン)
        <div className="inline-flex rounded-full border-2 border-black p-0.5 dark:border-white">
          {languages.map((pl) => (
            <label key={pl} className="cursor-pointer">
              <input
                type="radio"
                className="peer sr-only"
                name="programmingLanguage"
                value={pl}
                checked={programmingLanguage.language === pl}
                onChange={(e) => changeLanguage(e.target.value)}
              />
              <span className="block rounded-full px-3 py-1 text-sm transition-colors hover:bg-gray-100 peer-checked:bg-black peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-gray-400 dark:hover:bg-gray-800 dark:peer-checked:bg-white dark:peer-checked:text-black">
                {LANGUAGE_LABEL[pl] || pl}
              </span>
            </label>
          ))}
        </div>
      ) : (
        // 言語が多い場合のプルダウン(セグメントコントロールと同じ丸型の見た目)
        <div className="relative">
          <select
            aria-label="表示するプログラミング言語"
            className="cursor-pointer appearance-none rounded-full border-2 border-black bg-black py-1 pl-4 pr-9 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:border-white dark:bg-white dark:text-black"
            name="programmingLanguage"
            value={programmingLanguage.language}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            {languages.map((pl) => (
              <option key={pl} value={pl}>
                {LANGUAGE_LABEL[pl] || pl}
              </option>
            ))}
          </select>
          {/* 開閉アイコン */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-white dark:text-black"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M2 4l4 4 4-4" />
          </svg>
        </div>
      )}
    </fieldset>
  );
};

export default ProgrammingLanguageSelector;
