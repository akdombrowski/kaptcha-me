import "client-only";

// react
import { useState } from "react";
import type { ReactNode } from "react";

// kaptcha-me
import MotionCharacterImgBtn from "@/components/motion/MotionCharacterImgBtn";

// mui
import Box from "@mui/material/Box";

import type { IContainerSize } from "@/bd/BotDetection";
import type { Renderings } from "@/actions/customFunction";
import submitChoice from "@/actions/submitChoice";

export interface IKaptchaMeFormProps {
  formID: string;
  children?: ReactNode;
  renderings: Renderings;
  imgSize: number;
  containerSize: IContainerSize;
}

export default function KaptchaMeForm(props: IKaptchaMeFormProps) {
  const [result, setResult] = useState("");
  const { formID, renderings, containerSize, imgSize } = props;

  const formAction = async (formData: FormData) => {
    const response = await submitChoice(formData);
    setResult(response.message);
  };

  return (
    <Box
      component="form"
      action={formAction}
      name={formID}
      sx={{ height: "100%", width: "100%" }}
    >
      {Object.entries(renderings).map(([index, option]) =>
        option.img ? (
          <MotionCharacterImgBtn
            key={option.value}
            id={`optionBtn-${index}`}
            formID={formID}
            height={imgSize}
            src={option.img}
            value={option.value}
            top={option.pos}
            containerSize={containerSize}
            aspectRatio={100 / 68}
            delay={3}
          />
        ) : null,
      )}
      <Box
        role="status"
        aria-live="polite"
        sx={{ position: "relative", zIndex: 2 }}
      >
        {result}
      </Box>
    </Box>
  );
}
