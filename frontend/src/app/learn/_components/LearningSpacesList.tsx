import { LearningSpace } from "@/types/learning-space";

interface LearningSpacesListProps {
  spaces: LearningSpace[];
  onSpaceClick: (id: string) => void;
}

export default function LearningSpacesList({
  spaces,
  onSpaceClick,
}: LearningSpacesListProps) {
  if (!spaces.length) {
    return <p className="text-gray-500">No learning spaces yet.</p>;
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {spaces.map((space) => (
        <div
          key={space._id}
          onClick={() => onSpaceClick(space._id)}
          className="cursor-pointer p-4 bg-white rounded-lg shadow hover:shadow-md"
        >
          <h3 className="font-semibold text-lg">{space.topic}</h3>
          <p className="text-sm text-gray-500">
            Created: {new Date(space.createdAt).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}
