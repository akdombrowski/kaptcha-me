"use client";

import "client-only";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Avatar from "@mui/material/Avatar";
import Paper from "@mui/material/Paper";
import { useTheme, alpha } from "@mui/material/styles";

import DifficultySlider from "@/components/Login/DifficultySlider";

import loginFormSubmit from "@/actions/loginFormSubmit";
import { useRouter } from "next/navigation";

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
