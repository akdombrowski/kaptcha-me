import "client-only";

// react
import { useRef, useState } from "react";
// kaptcha-me
import MotionKaptchaMeImgBtn from "@/components/motion/MotionKaptchaMeImgBtn";
// framer-motion
import { useAnimationFrame, useMotionValue } from "framer-motion";

// Interfaces and Types
import { IContainerSize } from "@/kaptchame/bd/BotDetection";
import type { FormEvent, SyntheticEvent } from "react";
import type { ButtonProps } from "@mui/material";
import type { MotionProps, MotionValue } from "framer-motion";
import { StaticImageData } from "next/image";

export interface CharacterImgBtnProps extends MotionProps {
  id: string;
  src: string | StaticImageData;
  containerSize: IContainerSize;
  formAction?:
    | ((event: SyntheticEvent, data: any) => void)
    | ((choice: FormEvent<HTMLButtonElement>) => Promise<void>);
  delay?: number;
  motionValue?: MotionValue;
  horizontal?: boolean;
  vertical?: boolean;
  startPos?: { [key: string]: string | number };
  endPos?: { [key: string]: string | number };
  direction?: string;
  btn?: ButtonProps;
  width?: number;
  height?: number;
  aspectRatio: number;
  formID: string;
  value: string;
  lane: number;
  ready: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}

/**
 * NextJS Fast Refresh
 *
 * Directive telling NextJS to remount on every edit
 * Do this to restart the motion animation from the beginning (and reset react state)
 */

/**
 * Start
 */

// @refresh reset

/**
 * End
 */

export function MotionCharacterImgBtn(props: CharacterImgBtnProps) {
  const {
    id,
    delay = 0,
    width,
    height,
    src,
    aspectRatio,
    containerSize,
    formID,
    value,
    lane,
    vertical = false,
  } = props;
  const [speed] = useState(() => {
    // Six independent draws make a bounded, roughly bell-shaped spread.
    let total = 0;
    for (let i = 0; i < 6; i++) total += Math.random();
    return 50 + (total / 6) * 140;
  });
  const direction = useRef(1);
  const startedAt = useRef<number | null>(null);

  const getDims = () => {
    let imgWidth, imgHeight;
    if (width) {
      imgWidth = width * containerSize.width * 0.9 * 0.01;
      imgHeight = ((width * containerSize.width) / aspectRatio) * 0.9 * 0.01;
    } else if (height) {
      imgHeight = height * containerSize.height * 0.9 * 0.01;
      imgWidth = height * containerSize.height * aspectRatio * 0.9 * 0.01;
    } else {
      imgWidth = ((200 * containerSize.width) / aspectRatio) * 0.9 * 0.01;
      imgHeight = 200 * containerSize.height * aspectRatio * 0.9 * 0.01;
    }
    return { imgWidth, imgHeight };
  };
  const { imgWidth, imgHeight } = getDims();
  const start = vertical ? -imgHeight : -imgWidth;
  const end = vertical ? containerSize.height : containerSize.width;
  const position = useMotionValue(start);
  const scaleX = useMotionValue(1);

  useAnimationFrame((elapsed, delta) => {
    if (props.ready) startedAt.current ??= elapsed;
    if (
      startedAt.current === null ||
      elapsed - startedAt.current < delay * 1000 ||
      end <= 0
    ) {
      position.set(start);
      return;
    }

    // Move in CSS pixels per second. Resizing only changes the turn points.
    const step = (speed * delta) / 1000;
    const current = Math.max(start, Math.min(end, position.get()));
    let next = current + step * direction.current;
    if (next >= end || next <= start) {
      direction.current = next >= end ? -1 : 1;
      if (!vertical) scaleX.set(direction.current);
      next = Math.max(start, Math.min(end, next));
    }
    position.set(next);
  });

  return (
    <MotionKaptchaMeImgBtn
      id={id}
      formID={formID}
      width={imgWidth}
      height={imgHeight}
      src={src}
      value={value}
      lane={lane}
      vertical={vertical}
      disabled={!props.ready}
      onImageLoad={props.onImageLoad}
      onImageError={props.onImageError}
      style={vertical ? { y: position } : { x: position, scaleX }}
      aspectRatio={aspectRatio}
      whileHover={{
        scale: 3,
        transition: { duration: 0.1 },
      }}
      whileTap={{
        scale: 10,
        transition: { duration: 0.01 },
      }}
      exit={{ scale: 1000, transition: { duration: 0.1 } }}
    />
  );
}

export default MotionCharacterImgBtn;
