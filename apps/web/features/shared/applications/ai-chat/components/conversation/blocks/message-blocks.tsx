import { useShellApps } from "@/features/shared/shell/hooks/use-shell-apps";
import type { ChatBlock } from "../../../lib/chat";
import ActionButton from "./action-button";
import FileResultRow from "./file-result-row";
import FilesBlock from "./files-block";
import ImageBlock from "./image-block";
import SaveImageButton from "./save-image-button";

export default function MessageBlocks({
  blocks,
  messageId,
}: {
  blocks: ChatBlock[];
  messageId: string | null;
}) {
  const apps = useShellApps();
  const actions = blocks.flatMap((block) => {
    if (block.type !== "action") return [];
    const app = apps.find(({ id }) => id === block.app);
    return app ? [{ ...block, shellApp: app }] : [];
  });

  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === "files") {
          return block.files.length ? (
            <FilesBlock key={`files-${index}`} query={block.query}>
              {block.files.map((document) => (
                <FileResultRow key={document.documentId} document={document} />
              ))}
            </FilesBlock>
          ) : null;
        }
        if (block.type === "image") {
          return (
            <ImageBlock key={block.imageId} block={block}>
              {messageId ? (
                <SaveImageButton
                  messageId={messageId}
                  imageId={block.imageId}
                  saved={Boolean(block.documentId)}
                />
              ) : null}
            </ImageBlock>
          );
        }
        return null;
      })}
      {actions.length ? (
        <div className="flex flex-wrap gap-2">
          {actions.map(({ shellApp, section, label }) => (
            <ActionButton
              key={`${shellApp.id}-${section}`}
              app={shellApp}
              section={section}
              label={label}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
