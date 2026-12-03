import Image from "next/image";
import { User } from "lucide-react";
import type { PostedBy as PostedByData } from "@/lib/posts";

// The poster's avatar and username on the detail pages
const PostedBy = ({ postedBy }: { postedBy: PostedByData }) => {
  return (
    <span className="flex items-center gap-1 font-semibold text-gray-900">
      {postedBy.avatarUrl ? (
        <Image
          src={postedBy.avatarUrl}
          alt=""
          width={24}
          height={24}
          className="h-6 w-6 rounded-full object-cover"
        />
      ) : (
        <User className="h-4 w-4 text-gray-400" />
      )}
      {postedBy.username}
    </span>
  );
};

export default PostedBy;
