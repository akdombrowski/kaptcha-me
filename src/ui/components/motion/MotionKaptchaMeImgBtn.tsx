import { forwardRef } from "react";
import type { CSSProperties, SyntheticEvent } from "react";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";

import Image, { StaticImageData } from "next/image";

import { motion } from "framer-motion";

export interface KaptchaMeImgBtnProps {
  id: string;
  width?: string | number;
  height?: string | number;
  aspectRatio: number;
  formAction?: (event: SyntheticEvent<Element, Event>, data: any) => void;
  formID: string;
  src: string | StaticImageData;
  value: string;
  lane: number;
  vertical: boolean;
  style?: CSSProperties;
  disabled: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}

export const KaptchaMeImgBtn = forwardRef(
  (props: KaptchaMeImgBtnProps, ref) => {
    const { value, lane, vertical } = props;

    return (
      <Box
        className="motion-img-btn-box"
        ref={ref}
        minWidth={10}
        maxWidth="25vw"
        width={props?.width}
        height={props?.height}
        position="absolute"
        style={props.style}
        sx={{
          aspectRatio: props.aspectRatio,
          top: vertical ? 0 : `${lane}%`,
          left: vertical ? `${lane}%` : undefined,
        }}
      >
        <ButtonBase
          id={props.id}
          name="challenge"
          value={value}
          className="btn"
          sx={{
            width: "100%",
            height: "100%",
          }}
          type="submit"
          disabled={props.disabled}
          aria-label={vertical ? "Choose this character" : "Choose this racer"}
        >
          <Box width="100%" height="100%" position="relative">
            {props.src && (
              <Image
                src={props.src}
                alt="kaptcha-me option"
                sizes="35vw"
                quality={100}
                loading="eager"
                onLoad={props.onImageLoad}
                onError={props.onImageError}
                fill
                style={{
                  objectFit: "contain",
                  overflow: "hidden",
                }}
              />
            )}
          </Box>
        </ButtonBase>
      </Box>
    );
  },
);

export const MotionKaptchaMeImgBtn = motion.create(KaptchaMeImgBtn, {
  forwardMotionProps: true,
});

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

export default MotionKaptchaMeImgBtn;
