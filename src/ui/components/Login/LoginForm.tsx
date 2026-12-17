"use client";

import "client-only";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Avatar from "@mui/material/Avatar";
import Paper from "@mui/material/Paper";
import Image from "next/image";
import { useTheme, alpha } from "@mui/material/styles";

import DifficultySlider from "@/components/Login/DifficultySlider";

import loginFormSubmit from "@/actions/loginFormSubmit";
import { useRouter } from "next/navigation";
import { gameThemes } from "@/utils/gameThemes";

export default function LoginForm(props) {
  const [error, setError] = useState("");
  const theme = useTheme();
  const router = useRouter();
  const handleSubmit = async (data: FormData) => {
    setError("");
    const result = await loginFormSubmit(data);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (window) {
      window.sessionStorage.setItem(
        "renderings",
        JSON.stringify(result.renderings),
      );
    }

    router.push("/kaptchame");
  };

  return (
    <Stack
      id="loginForm"
      name="loginForm"
      justifyContent="flex-start"
      alignItems="stretch"
      component="form"
      // noValidate
      action={handleSubmit}
      width="100%"
      // sx={{ backgroundColor: alpha("#000", 0.9), borderRadius: "10%" }}
    >
      <Stack
        justifyContent="flex-start"
        px={{ xs: 2, sm: 3 }}
        component={Paper}
        elevation={6}
        py={{ xs: 2, md: 4 }}
        sx={{
          // backgroundColor: alpha("#000", 0.75),
          borderRadius: "10%",
          backgroundBlendMode: "overlay",
        }}
      >
        <Stack
          spacing={1}
          direction="row"
          justifyContent="center"
          alignItems="center"
          py={0}
          my={0}
        >
          <Avatar
            sx={{
              width: "30px",
              height: "30px",
              bgcolor: theme.palette.text.secondary,
            }}
          >
            <LockOutlinedIcon fontSize="small" />
          </Avatar>
          <Typography component="h1" variant="h3">
            Bot challenge
          </Typography>
        </Stack>
        <Box
          component="fieldset"
          sx={{ m: 0, mt: 2, p: 0, minWidth: 0, border: 0 }}
        >
          <Typography component="legend" variant="subtitle1" sx={{ mb: 1 }}>
            Choose a theme
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
              },
              gap: 1,
            }}
          >
            {Object.entries(gameThemes).map(([id, { label, bg }]) => (
              <Box
                key={id}
                component="label"
                sx={{
                  position: "relative",
                  cursor: "pointer",
                  "& input": { position: "absolute", opacity: 0 },
                  "& input:checked + span": {
                    borderColor: "primary.main",
                    bgcolor: "action.selected",
                    boxShadow: (theme) =>
                      `0 0 0 2px ${theme.palette.primary.main}, 0 0 18px ${alpha(theme.palette.primary.main, 0.45)}`,
                    transform: "translateY(-2px)",
                  },
                  "& input:checked + span .theme-selectedIndicator": {
                    opacity: 1,
                    transform: "translateY(0)",
                  },
                  "& input:focus-visible + span": {
                    outline: "2px solid",
                    outlineOffset: 2,
                  },
                }}
              >
                <input
                  type="radio"
                  name="theme"
                  value={id}
                  defaultChecked={id === "racing"}
                />
                <Box
                  component="span"
                  sx={{
                    display: "block",
                    overflow: "hidden",
                    textAlign: "center",
                    border: "2px solid",
                    borderColor: "divider",
                    borderRadius: 1,
                    transition: (theme) =>
                      theme.transitions.create([
                        "background-color",
                        "border-color",
                        "box-shadow",
                        "transform",
                      ]),
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      display: "block",
                      position: "relative",
                      aspectRatio: "16 / 9",
                      bgcolor: "action.hover",
                    }}
                  >
                    <Image
                      src={bg}
                      alt=""
                      fill
                      sizes="(max-width: 600px) 45vw, 180px"
                      style={{ objectFit: "cover" }}
                    />
                    <Box
                      className="theme-selectedIndicator"
                      component="span"
                      sx={{
                        position: "absolute",
                        top: 6,
                        right: 6,
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        px: 0.75,
                        py: 0.25,
                        color: "primary.contrastText",
                        bgcolor: "primary.main",
                        borderRadius: 10,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        lineHeight: 1,
                        opacity: 0,
                        transform: "translateY(-4px)",
                        transition: (theme) =>
                          theme.transitions.create(["opacity", "transform"]),
                      }}
                    >
                      <CheckCircleIcon sx={{ fontSize: 15 }} />
                      Selected
                    </Box>
                  </Box>
                  <Typography
                    component="span"
                    variant="body2"
                    sx={{ display: "block", py: 0.5 }}
                  >
                    {label}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        <Box mt={1}>
          <DifficultySlider formID="loginForm" />
        </Box>
        <Stack spacing={1} my={1}>
          {error && <Alert severity="error">{error}</Alert>}
          <Button fullWidth type="submit" variant="contained" color="primary">
            Start challenge
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
