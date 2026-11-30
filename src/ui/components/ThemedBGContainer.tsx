"use client";
import "client-only";

import Box from "@mui/material/Box";
import Image from "next/image";
import { ReactNode, forwardRef } from "react";
import Countdown from "@/components/Countdown";

export interface ThemedBGContainerProps {
  children: ReactNode;
  themeSrc: string;
  ready: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}

export const ThemedBGContainer = forwardRef<
  HTMLDivElement,
  ThemedBGContainerProps
>((props: ThemedBGContainerProps, ref) => {
  return (
    <Box
      id="themedBGContainer"
      ref={ref}
      width="100vw"
      height="100vh"
      sx={{ overflow: "hidden", position: "relative" }}
    >
      <Image
        src={props.themeSrc}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        onLoad={props.onImageLoad}
        onError={props.onImageError}
        style={{
          objectFit: "cover",
          visibility: props.ready ? "visible" : "hidden",
        }}
      />
      {props.ready && <Countdown />}
      {props.children}
    </Box>
  );
});

export default ThemedBGContainer;
