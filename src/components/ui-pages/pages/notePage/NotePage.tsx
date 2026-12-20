import Layout from "../../layout/Layout";
import Container from "../../../ui-elements/container/Container";
import Head from "next/head";
import NoteType from "../../../../interfaces/note";
import { TITLE } from "../../../../lib/constants";
import PostHeader from "../../../ui-parts/postHeader/PostHeader";
import PostBody from "../../../ui-elements/postBody/PostBody";
import { useRecoilValue } from "recoil";
import { programmingLanguageState } from "../../../../atoms/ProgrammingLanguage";
import {
  useClientOnly,
  useHighlightJs,
  useProgrammingLanguageContent,
} from "../../../../hooks/notePage";

type Props = {
  note: NoteType;
  canChangeProgrammingLanguage?: boolean;
};

const NotePage = ({ note, canChangeProgrammingLanguage }: Props) => {
  const isClient = useClientOnly();
  // highlight.js
  useHighlightJs(isClient);
  // プログラミング言語の切り替え
  const programmingLanguage = useRecoilValue(programmingLanguageState);
  useProgrammingLanguageContent(programmingLanguage.language, note.content);

  return (
    <Layout canChangeProgrammingLanguage={canChangeProgrammingLanguage}>
      <Container>
        <article className="mb-32">
          <Head>
            <title>
              {note.title} | {TITLE}
            </title>
            {note.ogImage ? (
              <meta property="og:image" content={note.ogImage.url} />
            ) : (
              <></>
            )}
            {note.link?.css &&
              note.link.css.map((cssPath) => {
                return <link rel="stylesheet" type="text/css" href={cssPath} />;
              })}
          </Head>
          <PostHeader
            title={note.title}
            coverImage={note.coverImage}
            date={note.date}
            author={note.author}
            tag={note.tag}
          />
          <PostBody content={note.content} />
        </article>
      </Container>
    </Layout>
  );
};

export default NotePage;
