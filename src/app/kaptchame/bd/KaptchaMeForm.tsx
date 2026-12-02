import "client-only";

// react
import { useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

// kaptcha-me
import MotionCharacterImgBtn from "@/components/motion/MotionCharacterImgBtn";

// mui
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

import type { IContainerSize } from "@/bd/BotDetection";
import type { Renderings } from "@/actions/customFunction";
import submitChoice from "@/actions/submitChoice";
import type { ChallengeResult } from "@/actions/submitChoice";

export interface IKaptchaMeFormProps {
  formID: string;
  children?: ReactNode;
  renderings: Renderings;
  imgSize: number;
  vertical: boolean;
  containerSize: IContainerSize;
  ready: boolean;
  onImageLoad: (index: string) => void;
  onImageError: () => void;
}

export default function KaptchaMeForm(props: IKaptchaMeFormProps) {
  const [result, setResult] = useState<ChallengeResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { formID, renderings, containerSize, imgSize } = props;
  const [speeds] = useState(() => {
    const count = Object.values(renderings).filter(
      (option) => option.img,
    ).length;
    // Space speeds evenly, then shuffle so the speed gives no clue about the lane or answer.
    const slots = Array.from({ length: count }, (_, index) =>
      count === 1 ? 180 : 60 + (240 * index) / (count - 1),
    );
    for (let index = slots.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [slots[index], slots[other]] = [slots[other], slots[index]];
    }
    return slots;
  });

  const formAction = async (formData: FormData) => {
    if (!props.ready || isSubmitting) return;

    setIsSubmitting(true);
    try {
      setResult(await submitChoice(formData));
    } catch {
      setResult({
        ok: false,
        message: "We couldn't check that answer. Please try a new challenge.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const restart = () => {
    window.sessionStorage.removeItem("renderings");
    router.push("/");
  };

  if (result) {
    const title = result.ok ? "You got it!" : "Not quite";
    const hint =
      "kaptcha-me asks you to spot the real me. Hint: can you spot any differences in the flags?";

    return (
      <Stack
        role="main"
        alignItems="center"
        justifyContent="center"
        sx={{ minHeight: "100%", px: 2, position: "relative", zIndex: 3 }}
      >
        <Paper
          elevation={12}
          sx={{
            width: "min(100%, 32rem)",
            p: { xs: 3, sm: 5 },
            textAlign: "center",
            border: 2,
            borderColor: result.ok ? "success.main" : "error.main",
            borderRadius: 4,
          }}
        >
          <Stack spacing={2.5} alignItems="center">
            {result.ok ? (
              <CheckCircleOutlineIcon color="success" sx={{ fontSize: 72 }} />
            ) : (
              <HighlightOffIcon color="error" sx={{ fontSize: 72 }} />
            )}
            <Typography component="h1" variant="h3">
              {title}
            </Typography>
            <Typography variant="h6">{result.message}</Typography>
            <Typography color="text.secondary">{hint}</Typography>
            <Button
              type="button"
              variant="contained"
              size="large"
              onClick={restart}
              sx={{ mt: 1 }}
            >
              Back to start
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <Box
      component="form"
      action={formAction}
      name={formID}
      aria-busy={isSubmitting}
      sx={{
        height: "100%",
        width: "100%",
        visibility: props.ready ? "visible" : "hidden",
      }}
    >
      {Object.entries(renderings)
        .filter(([, option]) => option.img)
        .map(([index, option], speedIndex) => (
          <MotionCharacterImgBtn
            key={option.value}
            id={`optionBtn-${index}`}
            formID={formID}
            height={imgSize}
            src={option.img}
            value={option.value}
            lane={option.pos}
            speed={speeds[speedIndex]}
            vertical={props.vertical}
            containerSize={containerSize}
            aspectRatio={100 / 68}
            delay={3}
            ready={props.ready}
            onImageLoad={() => props.onImageLoad(index)}
            onImageError={props.onImageError}
          />
        ))}
      {isSubmitting && (
        <Stack
          role="status"
          aria-live="polite"
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{
            position: "absolute",
            zIndex: 3,
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            bgcolor: "background.paper",
            borderRadius: 2,
            px: 2,
            py: 1,
          }}
        >
          <CircularProgress size={20} />
          <Typography>Checking your answer…</Typography>
        </Stack>
      )}
    </Box>
  );
}
