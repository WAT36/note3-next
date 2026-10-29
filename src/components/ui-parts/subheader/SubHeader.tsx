import { BreadCrumb } from "../../ui-elements/bread-crumb/BreadCrumb";
import ProgrammingLanguageSelector from "../../ui-elements/programmingLanguageSelector/ProgrammingLanguageSelector";

type Props = { canChangeProgrammingLanguage?: boolean };

const SubHeader = ({ canChangeProgrammingLanguage }: Props) => {
  return (
    // 狭い画面では言語切り替えをパンくずリストの下に回り込ませる
    <div className="flex flex-wrap items-center">
      <BreadCrumb />
      {canChangeProgrammingLanguage ? <ProgrammingLanguageSelector /> : <></>}
    </div>
  );
};

export default SubHeader;
