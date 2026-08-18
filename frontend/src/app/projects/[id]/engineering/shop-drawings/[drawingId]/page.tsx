import DrawingDetailsPage from "@/modules/engineering/shop-drawings/pages/DrawingDetailsPage";

type Props = {
  params: Promise<{
    id: string;
    drawingId: string;
  }>;
};

export default async function Page({
  params,
}: Props) {
  const {
    id,
    drawingId,
  } = await params;

  return (
    <DrawingDetailsPage
      projectId={id}
      drawingId={drawingId}
    />
  );
}