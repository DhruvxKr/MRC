import dynamic from "next/dynamic";

const ThreeDProofOfConcept = dynamic(
  () => import("components/ThreeDProofOfConcept/ThreeDProofOfConcept"),
  { ssr: false },
);

export default function ThreeDPocPage() {
  return <ThreeDProofOfConcept />;
}
