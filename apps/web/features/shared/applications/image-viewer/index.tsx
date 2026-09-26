import { DocumentItem } from "../../types/documents";
import DownloadButton from "./components/download-button";
import ImageCanvas from "./components/image-canvas";
import ImageTools from "./components/image-tools";
import ImageViewProvider from "./components/image-view-provider";
import ResetViewButton from "./components/reset-view-button";
import RotateButton from "./components/rotate-button";
import ToolbarDivider from "./components/toolbar-divider";
import ZoomInButton from "./components/zoom-in-button";
import ZoomOutButton from "./components/zoom-out-button";

export default function ImageViewer({ document }: { document: DocumentItem }) {
  return (
    <ImageViewProvider>
      <div className="relative flex min-h-0 grow flex-col">
        <ImageCanvas document={document} />
        <ImageTools>
          <ZoomOutButton />
          <ResetViewButton />
          <ZoomInButton />
          <ToolbarDivider />
          <RotateButton direction="left" />
          <RotateButton direction="right" />
          <ToolbarDivider />
          <DownloadButton document={document} />
        </ImageTools>
      </div>
    </ImageViewProvider>
  );
}
