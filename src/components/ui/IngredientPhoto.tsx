import Image from "next/image";
import { INGREDIENT_IMAGES, type IngredientName } from "@/data/content";

type Props = {
  name: IngredientName;
  className?: string;
  /** Rendered width hint for next/image, e.g. "17vw". */
  sizes?: string;
};

/** Transparent ingredient photo (lettuce, tomato, cheese or patty). */
export default function IngredientPhoto({ name, className, sizes = "20vw" }: Props) {
  const img = INGREDIENT_IMAGES.find((i) => i.name === name)!;
  return (
    <Image
      src={img.src}
      alt=""
      width={img.width}
      height={img.height}
      sizes={sizes}
      draggable={false}
      className={className}
    />
  );
}
