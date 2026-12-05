import Image from "next/image";
import { logo } from "@/lib/site";

/** The RF monogram. Size it with a height class; width follows the aspect ratio. */
export default function Logo({
  className = "h-8",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={logo.src}
      width={logo.width}
      height={logo.height}
      alt=""
      priority={priority}
      className={`w-auto select-none ${className}`}
    />
  );
}
